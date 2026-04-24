'use client';

import { DollarSign, ShoppingCart, Package, TrendingUp, Users, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { DashboardStats } from '@/lib/types';

interface StatsCardsProps {
  stats: DashboardStats;
  currencySymbol?: string;
}

export function StatsCards({ stats, currencySymbol = '$' }: StatsCardsProps) {
  const formatCurrency = (value: number) => {
    return `${currencySymbol}${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const cards = [
    {
      title: 'Total Revenue',
      value: formatCurrency(stats.totalRevenue),
      icon: DollarSign,
      description: 'Total sales this month',
      trend: '+12.5%',
      trendUp: true,
      color: 'text-chart-1',
      bgColor: 'bg-chart-1/10',
    },
    {
      title: 'Sales Count',
      value: stats.salesCount.toString(),
      icon: ShoppingCart,
      description: 'Transactions this month',
      trend: '+8.2%',
      trendUp: true,
      color: 'text-chart-2',
      bgColor: 'bg-chart-2/10',
    },
    {
      title: 'Purchases',
      value: formatCurrency(stats.totalPurchases),
      icon: Package,
      description: 'Total purchases this month',
      trend: '-3.1%',
      trendUp: false,
      color: 'text-chart-3',
      bgColor: 'bg-chart-3/10',
    },
    {
      title: 'Net Profit',
      value: formatCurrency(stats.totalProfit),
      icon: TrendingUp,
      description: 'Profit this month',
      trend: '+15.3%',
      trendUp: true,
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
    {
      title: 'Customers',
      value: stats.customersCount.toString(),
      icon: Users,
      description: 'Total active customers',
      trend: '+5.7%',
      trendUp: true,
      color: 'text-chart-4',
      bgColor: 'bg-chart-4/10',
    },
    {
      title: 'Low Stock',
      value: stats.lowStockCount.toString(),
      icon: AlertTriangle,
      description: 'Items need restocking',
      trend: stats.lowStockCount > 0 ? 'Attention' : 'All good',
      trendUp: stats.lowStockCount === 0,
      color: stats.lowStockCount > 0 ? 'text-warning' : 'text-success',
      bgColor: stats.lowStockCount > 0 ? 'bg-warning/10' : 'bg-success/10',
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {cards.map((card) => (
        <Card key={card.title} className="relative overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {card.title}
            </CardTitle>
            <div className={`rounded-lg p-2 ${card.bgColor}`}>
              <card.icon className={`size-4 ${card.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{card.value}</div>
            <div className="flex items-center gap-2 mt-1">
              <span
                className={`text-xs font-medium ${
                  card.trendUp ? 'text-success' : 'text-destructive'
                }`}
              >
                {card.trend}
              </span>
              <span className="text-xs text-muted-foreground">
                {card.description}
              </span>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
