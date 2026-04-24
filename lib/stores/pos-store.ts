import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { v4 as uuid } from 'uuid';
import type { CartItem, Product, Customer, Transaction, PaymentMethod, ProductVariant } from '@/lib/types';
import { db, addToSyncQueue } from '@/lib/db/dexie';
import { useAuthStore } from './auth-store';

interface POSState {
  // Cart
  cart: CartItem[];
  selectedCustomer: Customer | null;
  
  // Held transactions
  heldTransactions: { id: string; cart: CartItem[]; customer: Customer | null; createdAt: Date }[];
  
  // Discounts
  cartDiscount: number;
  cartDiscountType: 'percent' | 'amount';
  
  // Tax
  taxRate: number;
  
  // UI State
  isPaymentModalOpen: boolean;
  isCustomerModalOpen: boolean;
  selectedCategory: string | null;
  searchQuery: string;
}

interface POSActions {
  // Cart operations
  addToCart: (product: Product, quantity?: number, variant?: ProductVariant, customPrice?: number) => void;
  updateCartItemQuantity: (itemId: string, quantity: number) => void;
  updateCartItemPrice: (itemId: string, price: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  
  // Item discount
  applyItemDiscount: (itemId: string, discount: number, type: 'percent' | 'amount') => void;
  
  // Cart discount
  setCartDiscount: (discount: number, type: 'percent' | 'amount') => void;
  
  // Customer
  setSelectedCustomer: (customer: Customer | null) => void;
  
  // Hold/Recall
  holdTransaction: () => void;
  recallTransaction: (id: string) => void;
  deleteHeldTransaction: (id: string) => void;
  
  // Payment
  openPaymentModal: () => void;
  closePaymentModal: () => void;
  processPayment: (paymentMethod: PaymentMethod, amountPaid: number) => Promise<Transaction | null>;
  
  // UI
  setSelectedCategory: (categoryId: string | null) => void;
  setSearchQuery: (query: string) => void;
  openCustomerModal: () => void;
  closeCustomerModal: () => void;
  
  // Calculated values
  getSubtotal: () => number;
  getDiscountAmount: () => number;
  getTaxAmount: () => number;
  getTotal: () => number;
}

export const usePOSStore = create<POSState & POSActions>()(
  persist(
    (set, get) => ({
      cart: [],
      selectedCustomer: null,
      heldTransactions: [],
      cartDiscount: 0,
      cartDiscountType: 'percent',
      taxRate: 10, // 10% default tax
      isPaymentModalOpen: false,
      isCustomerModalOpen: false,
      selectedCategory: null,
      searchQuery: '',

      addToCart: (product: Product, quantity = 1, variant?: ProductVariant, customPrice?: number) => {
        const { cart } = get();
        
        // Check if item already exists
        const existingIndex = cart.findIndex(
          item => item.productId === product.id && item.variantId === variant?.id
        );
        
        if (existingIndex >= 0) {
          // Update quantity
          const newCart = [...cart];
          newCart[existingIndex].quantity += quantity;
          newCart[existingIndex].total = newCart[existingIndex].quantity * newCart[existingIndex].unitPrice;
          set({ cart: newCart });
        } else {
          // Add new item
          const unitPrice = customPrice ?? variant?.sellingPrice ?? product.sellingPrice;
          const newItem: CartItem = {
            id: uuid(),
            productId: product.id,
            product,
            variantId: variant?.id,
            variant,
            quantity,
            unit: product.unit,
            unitPrice,
            customPrice,
            discountAmount: 0,
            discountPercent: 0,
            total: quantity * unitPrice,
            batchNumber: product.batchNumber,
            expiryDate: product.expiryDate,
          };
          set({ cart: [...cart, newItem] });
        }
      },

      updateCartItemQuantity: (itemId: string, quantity: number) => {
        if (quantity <= 0) {
          get().removeFromCart(itemId);
          return;
        }
        
        const { cart } = get();
        const newCart = cart.map(item => {
          if (item.id === itemId) {
            const baseTotal = quantity * item.unitPrice;
            const discountAmount = item.discountPercent > 0 
              ? baseTotal * (item.discountPercent / 100)
              : item.discountAmount;
            return {
              ...item,
              quantity,
              total: baseTotal - discountAmount,
            };
          }
          return item;
        });
        set({ cart: newCart });
      },

      updateCartItemPrice: (itemId: string, price: number) => {
        const { cart } = get();
        const newCart = cart.map(item => {
          if (item.id === itemId) {
            return {
              ...item,
              unitPrice: price,
              customPrice: price,
              total: item.quantity * price - item.discountAmount,
            };
          }
          return item;
        });
        set({ cart: newCart });
      },

      removeFromCart: (itemId: string) => {
        set({ cart: get().cart.filter(item => item.id !== itemId) });
      },

      clearCart: () => {
        set({
          cart: [],
          selectedCustomer: null,
          cartDiscount: 0,
          cartDiscountType: 'percent',
        });
      },

      applyItemDiscount: (itemId: string, discount: number, type: 'percent' | 'amount') => {
        const { cart } = get();
        const newCart = cart.map(item => {
          if (item.id === itemId) {
            const baseTotal = item.quantity * item.unitPrice;
            const discountAmount = type === 'percent' ? baseTotal * (discount / 100) : discount;
            return {
              ...item,
              discountAmount: type === 'amount' ? discount : discountAmount,
              discountPercent: type === 'percent' ? discount : 0,
              total: baseTotal - discountAmount,
            };
          }
          return item;
        });
        set({ cart: newCart });
      },

      setCartDiscount: (discount: number, type: 'percent' | 'amount') => {
        set({ cartDiscount: discount, cartDiscountType: type });
      },

      setSelectedCustomer: (customer: Customer | null) => {
        set({ selectedCustomer: customer });
      },

      holdTransaction: () => {
        const { cart, selectedCustomer, heldTransactions, clearCart } = get();
        if (cart.length === 0) return;
        
        const held = {
          id: uuid(),
          cart: [...cart],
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
            cart: held.cart,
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

      openPaymentModal: () => set({ isPaymentModalOpen: true }),
      closePaymentModal: () => set({ isPaymentModalOpen: false }),

      processPayment: async (paymentMethod: PaymentMethod, amountPaid: number) => {
        const { cart, selectedCustomer, getSubtotal, getDiscountAmount, getTaxAmount, getTotal, clearCart, closePaymentModal } = get();
        
        if (cart.length === 0) return null;
        
        const authState = useAuthStore.getState();
        const { company, user } = authState;
        
        if (!company || !user) return null;
        
        const total = getTotal();
        const change = paymentMethod === 'cash' ? Math.max(0, amountPaid - total) : 0;
        const amountDue = paymentMethod === 'credit' || paymentMethod === 'partial' 
          ? total - amountPaid 
          : 0;
        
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
          items: cart.map(item => ({
            id: item.id,
            productId: item.productId,
            productName: item.product.name,
            sku: item.product.sku,
            variantId: item.variantId,
            variantName: item.variant?.name,
            quantity: item.quantity,
            unit: item.unit,
            unitPrice: item.unitPrice,
            costPrice: item.product.costPrice,
            discountAmount: item.discountAmount,
            discountPercent: item.discountPercent,
            total: item.total,
            batchNumber: item.batchNumber,
            expiryDate: item.expiryDate,
          })),
          subtotal: getSubtotal(),
          discountAmount: getDiscountAmount(),
          discountPercent: 0,
          taxAmount: getTaxAmount(),
          taxPercent: get().taxRate,
          total,
          paymentMethod,
          amountPaid,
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
          for (const item of cart) {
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
          closePaymentModal();
          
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

      openCustomerModal: () => set({ isCustomerModalOpen: true }),
      closeCustomerModal: () => set({ isCustomerModalOpen: false }),

      getSubtotal: () => {
        return get().cart.reduce((sum, item) => sum + item.total, 0);
      },

      getDiscountAmount: () => {
        const { cartDiscount, cartDiscountType, getSubtotal } = get();
        const subtotal = getSubtotal();
        
        if (cartDiscountType === 'percent') {
          return subtotal * (cartDiscount / 100);
        }
        return cartDiscount;
      },

      getTaxAmount: () => {
        const { taxRate, getSubtotal, getDiscountAmount } = get();
        const taxableAmount = getSubtotal() - getDiscountAmount();
        return taxableAmount * (taxRate / 100);
      },

      getTotal: () => {
        const { getSubtotal, getDiscountAmount, getTaxAmount } = get();
        return getSubtotal() - getDiscountAmount() + getTaxAmount();
      },
    }),
    {
      name: 'pos-cart-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        cart: state.cart,
        selectedCustomer: state.selectedCustomer,
        heldTransactions: state.heldTransactions,
        cartDiscount: state.cartDiscount,
        cartDiscountType: state.cartDiscountType,
        taxRate: state.taxRate,
      }),
    }
  )
);
