import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { User, Company, BusinessType } from '@/lib/types';
import { initializeDemoData } from '@/lib/db/mock-data';
import { db } from '@/lib/db/dexie';

interface AuthState {
  user: User | null;
  company: Company | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthActions {
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: RegisterData) => Promise<boolean>;
  logout: () => void;
  setLoading: (loading: boolean) => void;
  clearError: () => void;
  updateCompany: (company: Partial<Company>) => void;
  updateUser: (user: Partial<User>) => void;
}

interface RegisterData {
  companyName: string;
  businessType: BusinessType;
  userName: string;
  email: string;
  password: string;
}

// Demo credentials for testing
const DEMO_CREDENTIALS = {
  email: 'admin@demo.com',
  password: 'demo123',
};

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      user: null,
      company: null,
      token: null,
      isAuthenticated: false,
      isLoading: true, // Start with loading to check persisted state
      error: null,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        
        try {
          // Simulate API call delay
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // Check for existing user data in localStorage
          const state = get();
          if (state.user && state.company && state.user.email === email) {
            set({ isAuthenticated: true, isLoading: false });
            return true;
          }
          
          // Demo login - in production this would be an API call
          if (email === DEMO_CREDENTIALS.email && password === DEMO_CREDENTIALS.password) {
            // Check if demo data exists
            const existingProducts = await db.products.count();
            
            if (existingProducts === 0) {
              // Initialize with retail as default demo
              const demoData = await initializeDemoData('retail', 'Demo Retail Store', 'Demo Admin', email);
              
              // Save to IndexedDB
              await db.categories.bulkAdd(demoData.categories);
              await db.products.bulkAdd(demoData.products);
              await db.customers.bulkAdd(demoData.customers);
              await db.suppliers.bulkAdd(demoData.suppliers);
              await db.transactions.bulkAdd(demoData.transactions);
              
              set({
                user: demoData.user,
                company: demoData.company,
                token: 'demo-jwt-token',
                isAuthenticated: true,
                isLoading: false,
              });
            } else {
              // Use existing data
              set({
                isAuthenticated: true,
                isLoading: false,
              });
            }
            
            return true;
          }
          
          set({ error: 'Invalid email or password', isLoading: false });
          return false;
        } catch (error) {
          console.error('[v0] Login error:', error);
          set({ error: 'An error occurred during login', isLoading: false });
          return false;
        }
      },

      register: async (data: RegisterData) => {
        set({ isLoading: true, error: null });
        
        try {
          // Simulate API call delay
          await new Promise(resolve => setTimeout(resolve, 800));
          
          // Clear any existing data
          await db.delete();
          await db.open();
          
          // Initialize demo data with user's choices
          const demoData = await initializeDemoData(
            data.businessType,
            data.companyName,
            data.userName,
            data.email
          );
          
          // Save to IndexedDB
          await db.categories.bulkAdd(demoData.categories);
          await db.products.bulkAdd(demoData.products);
          await db.customers.bulkAdd(demoData.customers);
          await db.suppliers.bulkAdd(demoData.suppliers);
          await db.transactions.bulkAdd(demoData.transactions);
          
          set({
            user: demoData.user,
            company: demoData.company,
            token: `jwt-token-${Date.now()}`,
            isAuthenticated: true,
            isLoading: false,
          });
          
          return true;
        } catch (error) {
          console.error('[v0] Registration error:', error);
          set({ error: 'An error occurred during registration', isLoading: false });
          return false;
        }
      },

      logout: () => {
        set({
          user: null,
          company: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
          error: null,
        });
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      clearError: () => {
        set({ error: null });
      },

      updateCompany: (companyUpdate: Partial<Company>) => {
        const { company } = get();
        if (company) {
          set({ company: { ...company, ...companyUpdate, updatedAt: new Date() } });
        }
      },

      updateUser: (userUpdate: Partial<User>) => {
        const { user } = get();
        if (user) {
          set({ user: { ...user, ...userUpdate, updatedAt: new Date() } });
        }
      },
    }),
    {
      name: 'pos-auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        company: state.company,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.isLoading = false;
        }
      },
    }
  )
);
