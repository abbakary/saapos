import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { v4 as uuid } from 'uuid';
import type { Customer, Transaction, PaymentMethod, UnitType } from '@/lib/types';
import { db, addToSyncQueue } from '@/lib/db/dexie';
import { useAuthStore } from './auth-store';

export interface CartItem {
  productId: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  unit: UnitType;
  taxRate?: number;
  discount: number;
  variantId?: string;
  variantName?: string;
  batchNumber?: string;
  expiryDate?: Date;
}

export interface Payment {
  method: PaymentMethod;
  amount: number;
  reference?: string;
}

export interface HeldTransaction {
  id: string;
  items: CartItem[];
  customer: Customer | null;
  createdAt: Date;
}

interface POSState {
  // Cart
  items: CartItem[];
  selectedCustomer: Customer | null;
  
  // Held transactions
  heldTransactions: HeldTransaction[];
  
  // Discounts
  globalDiscount: number;
  globalDiscountType: 'percentage' | 'fixed';
  
  // Tax
  taxRate: number;
  
  // Payments
  payments: Payment[];
  
  // UI State
  isPaymentModalOpen: boolean;
  isCustomerModalOpen: boolean;
  selectedCategory: string | null;
  searchQuery: string;
}

interface POSComputed {
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  total: number;
}

interface POSActions {
  // Cart operations
  addItem: (item: CartItem) => void;
  updateQuantity: (index: number, quantity: number) => void;
  updateItemPrice: (index: number, price: number) => void;
  updateItemDiscount: (index: number, discount: number) => void;
  removeItem: (index: number) => void;
  clearCart: () => void;
  
  // Global discount
  setGlobalDiscount: (discount: number) => void;
  setGlobalDiscountType: (type: 'percentage' | 'fixed') => void;
  
  // Customer
  setSelectedCustomer: (customer: Customer | null) => void;
  
  // Hold/Recall
  holdTransaction: () => void;
  recallTransaction: (id: string) => void;
  deleteHeldTransaction: (id: string) => void;
  
  // Payment
  addPayment: (payment: Payment) => void;
  removePayment: (index: number) => void;
  clearPayments: () => void;
  
  // Complete sale
  completeSale: (cashierId: string) => Promise<Transaction | null>;
  
  // UI
  setSelectedCategory: (categoryId: string | null) => void;
  setSearchQuery: (query: string) => void;
  openPaymentModal: () => void;
  closePaymentModal: () => void;
  openCustomerModal: () => void;
  closeCustomerModal: () => void;
}

const calculateSubtotal = (items: CartItem[]) => {
  return items.reduce((sum, item) => {
    const itemTotal = item.price * item.quantity;
    const itemDiscount = item.discount > 0 ? itemTotal * (item.discount / 100) : 0;
    return sum + (itemTotal - itemDiscount);
  }, 0);
};

const calculateDiscountAmount = (subtotal: number, globalDiscount: number, globalDiscountType: 'percentage' | 'fixed') => {
  if (globalDiscountType === 'percentage') {
    return subtotal * (globalDiscount / 100);
  }
  return globalDiscount;
};

const calculateTaxAmount = (subtotal: number, discountAmount: number, taxRate: number) => {
  const taxableAmount = subtotal - discountAmount;
  return taxableAmount * (taxRate / 100);
};

export const usePOSStore = create<POSState & POSComputed & POSActions>()(
  persist(
    (set, get) => ({
      items: [],
      selectedCustomer: null,
      heldTransactions: [],
      globalDiscount: 0,
      globalDiscountType: 'percentage',
      taxRate: 0, // 0% default tax
      payments: [],
      isPaymentModalOpen: false,
      isCustomerModalOpen: false,
      selectedCategory: null,
      searchQuery: '',
      
      // Computed values
      get subtotal() {
        return calculateSubtotal(get().items);
      },
      get discountAmount() {
        return calculateDiscountAmount(get().subtotal, get().globalDiscount, get().globalDiscountType);
      },
      get taxAmount() {
        return calculateTaxAmount(get().subtotal, get().discountAmount, get().taxRate);
      },
      get total() {
        return get().subtotal - get().discountAmount + get().taxAmount;
      },

      addItem: (item: CartItem) => {
        const { items } = get();
        
        // Check if item already exists
        const existingIndex = items.findIndex(
          i => i.productId === item.productId && i.variantId === item.variantId
        );
        
        if (existingIndex >= 0) {
          // Update quantity
          const newItems = [...items];
          newItems[existingIndex].quantity += item.quantity;
          set({ items: newItems });
        } else {
          // Add new item
          set({ items: [...items, item] });
        }
      },

      updateQuantity: (index: number, quantity: number) => {
        if (quantity <= 0) {
          get().removeItem(index);
          return;
        }
        
        const { items } = get();
        const newItems = [...items];
        newItems[index] = { ...newItems[index], quantity };
        set({ items: newItems });
      },

      updateItemPrice: (index: number, price: number) => {
        const { items } = get();
        const newItems = [...items];
        newItems[index] = { ...newItems[index], price };
        set({ items: newItems });
      },

      updateItemDiscount: (index: number, discount: number) => {
        const { items } = get();
        const newItems = [...items];
        newItems[index] = { ...newItems[index], discount };
        set({ items: newItems });
      },

      removeItem: (index: number) => {
        set({ items: get().items.filter((_, i) => i !== index) });
      },

      clearCart: () => {
        set({
          items: [],
          selectedCustomer: null,
          globalDiscount: 0,
          globalDiscountType: 'percentage',
          payments: [],
        });
      },

      setGlobalDiscount: (discount: number) => {
        set({ globalDiscount: discount });
      },

      setGlobalDiscountType: (type: 'percentage' | 'fixed') => {
        set({ globalDiscountType: type });
      },

      setSelectedCustomer: (customer: Customer | null) => {
        set({ selectedCustomer: customer });
      },

      holdTransaction: () => {
        const { items, selectedCustomer, heldTransactions, clearCart } = get();
        if (items.length === 0) return;
        
        const held: HeldTransaction = {
          id: uuid(),
          items: [...items],
          customer: selectedCustomer,
          createdAt: new Date(),
        };
        
        set({ heldTransactions: [...heldTransactions, held] });
        clearCart();
      },

      recallTransaction: (id: string) => {
        const { heldTransactions } = get();
        const held = heldTransactions.find(h => h.id === id);
        
        if (held) {
          set({
            items: held.items,
            selectedCustomer: held.customer,
            heldTransactions: heldTransactions.filter(h => h.id !== id),
          });
        }
      },

      deleteHeldTransaction: (id: string) => {
        set({
          heldTransactions: get().heldTransactions.filter(h => h.id !== id),
        });
      },

      addPayment: (payment: Payment) => {
        set({ payments: [...get().payments, payment] });
      },

      removePayment: (index: number) => {
        set({ payments: get().payments.filter((_, i) => i !== index) });
      },

      clearPayments: () => {
        set({ payments: [] });
      },

      completeSale: async (cashierId: string) => {
        const { items, selectedCustomer, payments, clearCart } = get();
        const subtotal = calculateSubtotal(items);
        const discountAmount = calculateDiscountAmount(subtotal, get().globalDiscount, get().globalDiscountType);
        const taxAmount = calculateTaxAmount(subtotal, discountAmount, get().taxRate);
        const total = subtotal - discountAmount + taxAmount;
        
        if (items.length === 0) return null;
        
        const authState = useAuthStore.getState();
        const { company, user } = authState;
        
        if (!company || !user) return null;
        
        const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
        const change = totalPaid > total ? totalPaid - total : 0;
        const amountDue = total - Math.min(totalPaid, total);
        
        // Determine payment method
        const primaryPayment = payments[0];
        const paymentMethod: PaymentMethod = primaryPayment?.method || 'cash';
        
        // Generate transaction number
        const txnCount = await db.transactions.where('companyId').equals(company.id).count();
        const transactionNumber = `TXN-${String(txnCount + 1).padStart(5, '0')}`;
        
        const transaction: Transaction = {
          id: uuid(),
          companyId: company.id,
          transactionNumber,
          type: 'sale',
          status: amountDue > 0 ? 'pending' : 'completed',
          customerId: selectedCustomer?.id,
          customerName: selectedCustomer?.name ?? 'Walk-in Customer',
          items: items.map(item => ({
            id: uuid(),
            productId: item.productId,
            productName: item.name,
            sku: item.sku,
            variantId: item.variantId,
            variantName: item.variantName,
            quantity: item.quantity,
            unit: item.unit,
            unitPrice: item.price,
            costPrice: item.price * 0.7, // Estimated cost
            discountAmount: item.discount > 0 ? (item.price * item.quantity) * (item.discount / 100) : 0,
            discountPercent: item.discount,
            total: item.price * item.quantity * (1 - item.discount / 100),
            batchNumber: item.batchNumber,
            expiryDate: item.expiryDate,
          })),
          subtotal,
          discountAmount,
          discountPercent: get().globalDiscountType === 'percentage' ? get().globalDiscount : 0,
          taxAmount,
          taxPercent: get().taxRate,
          total,
          paymentMethod,
          amountPaid: totalPaid,
          change,
          amountDue,
          cashierId: user.id,
          cashierName: user.name,
          syncStatus: 'pending',
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        
        try {
          // Save to IndexedDB
          await db.transactions.add(transaction);
          
          // Update product stock
          for (const item of items) {
            await db.products.where('id').equals(item.productId).modify(product => {
              product.quantity -= item.quantity;
              product.updatedAt = new Date();
            });
          }
          
          // Update customer debt if credit sale
          if (amountDue > 0 && selectedCustomer) {
            await db.customers.where('id').equals(selectedCustomer.id).modify(customer => {
              customer.currentDebt += amountDue;
              customer.updatedAt = new Date();
            });
            
            // Create debt record
            await db.debts.add({
              id: uuid(),
              companyId: company.id,
              type: 'receivable',
              entityType: 'customer',
              entityId: selectedCustomer.id,
              entityName: selectedCustomer.name,
              referenceType: 'sale',
              referenceId: transaction.id,
              referenceNumber: transactionNumber,
              originalAmount: amountDue,
              paidAmount: 0,
              remainingAmount: amountDue,
              status: 'pending',
              payments: [],
              syncStatus: 'pending',
              createdAt: new Date(),
              updatedAt: new Date(),
            });
          }
          
          // Add to sync queue
          await addToSyncQueue({
            operation: 'create',
            entity: 'transaction',
            entityId: transaction.id,
            data: transaction as unknown as Record<string, unknown>,
            status: 'pending',
          });
          
          clearCart();
          
          return transaction;
        } catch (error) {
          console.error('[v0] Failed to process payment:', error);
          return null;
        }
      },

      setSelectedCategory: (categoryId: string | null) => {
        set({ selectedCategory: categoryId });
      },

      setSearchQuery: (query: string) => {
        set({ searchQuery: query });
      },

      openPaymentModal: () => set({ isPaymentModalOpen: true }),
      closePaymentModal: () => set({ isPaymentModalOpen: false }),
      openCustomerModal: () => set({ isCustomerModalOpen: true }),
      closeCustomerModal: () => set({ isCustomerModalOpen: false }),
    }),
    {
      name: 'pos-cart-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        items: state.items,
        selectedCustomer: state.selectedCustomer,
        heldTransactions: state.heldTransactions,
        globalDiscount: state.globalDiscount,
        globalDiscountType: state.globalDiscountType,
        taxRate: state.taxRate,
      }),
    }
  )
);
