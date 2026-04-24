'use client';

import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart';
import type { Transaction } from '@/lib/types';

interface SalesChartProps {
  transactions: Transaction[];
  currencySymbol?: string;
}

const chartConfig = {
  sales: {
    label: 'Sales',
    color: 'var(--color-chart-1)',
  },
  purchases: {
    label: 'Purchases',
    color: 'var(--color-chart-2)',
  },
};

export function SalesChart({ transactions, currencySymbol = '$' }: SalesChartProps) {
  const chartData = useMemo(() => {
    const today = new Date();
    const last7Days = [];
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      last7Days.push({
        date: date.toISOString().split('T')[0],
        label: date.toLocaleDateString('en-US', { weekday: 'short' }),
        sales: 0,
        purchases: 0,
      });
    }
    
    // Aggregate sales by day
    transactions.forEach((tx) => {
      const txDate = new Date(tx.createdAt).toISOString().split('T')[0];
      const dayData = last7Days.find((d) => d.date === txDate);
      if (dayData && tx.status === 'completed') {
        dayData.sales += tx.total;
      }
    });
    
    // Add some mock purchase data for visualization
    last7Days.forEach((day, index) => {
      day.purchases = Math.random() * (day.sales * 0.8) + 100;
    });
    
    return last7Days;
  }, [transactions]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sales Overview</CardTitle>
        <CardDescription>Daily sales and purchases for the last 7 days</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-muted" />
              <XAxis 
                dataKey="label" 
                tickLine={false} 
                axisLine={false}
                tick={{ fill: 'var(--color-muted-foreground)', fontSize: 12 }}
              />
              <YAxis 
                tickLine={false} 
                axisLine={false}
                tick={{ fill: 'var(--color-muted-foreground)', fontSize: 12 }}
                tickFormatter={(value) => `${currencySymbol}${value}`}
              />
              <Tooltip
                content={<ChartTooltipContent />}
                cursor={{ fill: 'var(--color-muted)', opacity: 0.3 }}
              />
              <Legend />
              <Bar
                dataKey="sales"
                name="Sales"
                fill="var(--color-chart-1)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="purchases"
                name="Purchases"
                fill="var(--color-chart-2)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
