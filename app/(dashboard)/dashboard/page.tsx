'use client';

import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useAuthStore } from '@/lib/stores/auth-store';
import { db } from '@/lib/db/dexie';
import { StatsCards } from '@/components/dashboard/stats-cards';
import { SalesChart } from '@/components/dashboard/sales-chart';
import { TopProducts } from '@/components/dashboard/top-products';
import { StockAlerts } from '@/components/dashboard/stock-alerts';
import { RecentTransactions } from '@/components/dashboard/recent-transactions';
import type { DashboardStats, Transaction, Product } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const { company } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);
  
  const products = useLiveQuery(
    async () => {
      if (!company?.id) return [];
      return db.products.where('companyId').equals(company.id).toArray();
    },
    [company?.id],
    []
  );
  
  const transactions = useLiveQuery(
    async () => {
      if (!company?.id) return [];
      return db.transactions
        .where('companyId')
        .equals(company.id)
        .reverse()
        .limit(50)
        .toArray();
    },
    [company?.id],
    []
  );
  
  const customers = useLiveQuery(
    async () => {
      if (!company?.id) return [];
      return db.customers.where('companyId').equals(company.id).toArray();
    },
    [company?.id],
    []
  );
  
  const suppliers = useLiveQuery(
    async () => {
      if (!company?.id) return [];
      return db.suppliers.where('companyId').equals(company.id).toArray();
    },
    [company?.id],
    []
  );
  
  const debts = useLiveQuery(
    async () => {
      if (!company?.id) return [];
      return db.debts.where('companyId').equals(company.id).toArray();
    },
    [company?.id],
    []
  );
  
  useEffect(() => {
    // Simulate loading delay for better UX
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);
  
  // Calculate stats
  const stats: DashboardStats = {
    totalRevenue: transactions?.reduce((sum, tx) => 
      tx.status === 'completed' ? sum + tx.total : sum, 0
    ) || 0,
    totalSales: transactions?.filter(tx => tx.status === 'completed').length || 0,
    totalPurchases: transactions?.reduce((sum, tx) => 
      tx.status === 'completed' ? sum + tx.items.reduce((itemSum, item) => itemSum + (item.costPrice * item.quantity), 0) : sum, 0
    ) || 0,
    totalProfit: 0,
    salesCount: transactions?.filter(tx => tx.status === 'completed').length || 0,
    customersCount: customers?.length || 0,
    suppliersCount: suppliers?.length || 0,
    productsCount: products?.length || 0,
    lowStockCount: products?.filter(p => p.quantity <= p.minStock && p.isActive).length || 0,
    expiringCount: products?.filter(p => {
      if (!p.expiryDate) return false;
      const daysUntilExpiry = Math.ceil(
        (new Date(p.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
      );
      return daysUntilExpiry <= 30 && daysUntilExpiry > 0;
    }).length || 0,
    pendingDebtsCount: debts?.filter(d => d.status === 'pending' || d.status === 'partial').length || 0,
    pendingDebtsAmount: debts?.reduce((sum, d) => 
      (d.status === 'pending' || d.status === 'partial') ? sum + d.remainingAmount : sum, 0
    ) || 0,
  };
  
  // Calculate profit
  stats.totalProfit = stats.totalRevenue - stats.totalPurchases;
  
  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        {/* Stats skeleton */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        
        {/* Charts skeleton */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-[400px] rounded-xl" />
          <Skeleton className="h-[400px] rounded-xl" />
        </div>
        
        {/* Tables skeleton */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-[360px] rounded-xl" />
          <Skeleton className="h-[360px] rounded-xl" />
        </div>
      </div>
    );
  }
  
  return (
    <div className="p-6 space-y-6">
      {/* Welcome message */}
      <div>
        <h1 className="text-2xl font-bold text-balance">
          Welcome back, {company?.name || 'User'}
        </h1>
        <p className="text-muted-foreground">
          {"Here's what's happening with your business today."}
        </p>
      </div>
      
      {/* Stats Cards */}
      <StatsCards stats={stats} currencySymbol={company?.currencySymbol || '$'} />
      
      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <SalesChart 
          transactions={transactions || []} 
          currencySymbol={company?.currencySymbol || '$'} 
        />
        <TopProducts transactions={transactions || []} />
      </div>
      
      {/* Alerts and Transactions Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <StockAlerts products={products || []} />
        <RecentTransactions 
          transactions={transactions || []} 
          currencySymbol={company?.currencySymbol || '$'} 
        />
      </div>
    </div>
  );
}
