'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  Users,
  DollarSign,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  Plus,
  Megaphone,
  CreditCard,
  Activity,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';

// Mock data for super admin dashboard
const stats = {
  totalCompanies: 156,
  activeCompanies: 142,
  totalUsers: 1284,
  monthlyRevenue: 45680,
  revenueGrowth: 12.5,
  newCompaniesThisMonth: 18,
  activeSubscriptions: 142,
  pendingApprovals: 5,
};

const recentCompanies = [
  { id: '1', name: 'Tech Solutions Inc.', type: 'retail', plan: 'pro', status: 'active', users: 8, date: '2 hours ago' },
  { id: '2', name: 'Best Pharmacy', type: 'pharmacy', plan: 'enterprise', status: 'active', users: 15, date: '5 hours ago' },
  { id: '3', name: 'Hardware World', type: 'building', plan: 'basic', status: 'pending', users: 3, date: '1 day ago' },
  { id: '4', name: 'Wholesale Express', type: 'wholesale', plan: 'pro', status: 'active', users: 6, date: '2 days ago' },
  { id: '5', name: 'Quick Mart', type: 'retail', plan: 'free', status: 'active', users: 2, date: '3 days ago' },
];

const activeAds = [
  { id: '1', title: 'Summer Sale Campaign', impressions: 12500, clicks: 450, status: 'active' },
  { id: '2', title: 'New Feature Announcement', impressions: 8200, clicks: 280, status: 'active' },
  { id: '3', title: 'Holiday Promotion', impressions: 5600, clicks: 120, status: 'scheduled' },
];

const subscriptionBreakdown = [
  { plan: 'Enterprise', count: 28, percentage: 18, color: 'bg-chart-1' },
  { plan: 'Pro', count: 65, percentage: 42, color: 'bg-chart-2' },
  { plan: 'Basic', count: 42, percentage: 27, color: 'bg-chart-3' },
  { plan: 'Free', count: 21, percentage: 13, color: 'bg-chart-4' },
];

const recentActivity = [
  { action: 'New company registered', target: 'Tech Solutions Inc.', time: '2 hours ago', type: 'company' },
  { action: 'Subscription upgraded', target: 'Best Pharmacy', time: '5 hours ago', type: 'subscription' },
  { action: 'Payment received', target: '$299 from Hardware World', time: '8 hours ago', type: 'payment' },
  { action: 'Ad campaign started', target: 'Summer Sale Campaign', time: '1 day ago', type: 'ad' },
  { action: 'User account created', target: 'john@techsolutions.com', time: '1 day ago', type: 'user' },
];

export default function AdminDashboardPage() {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Platform Overview</h1>
          <p className="text-muted-foreground">
            Monitor and manage all companies, users, and subscriptions
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href="/admin/reports">
              <TrendingUp className="mr-2 size-4" />
              View Reports
            </Link>
          </Button>
          <Button asChild>
            <Link href="/admin/companies/new">
              <Plus className="mr-2 size-4" />
              Add Company
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Companies
            </CardTitle>
            <Building2 className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalCompanies}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <span className="flex items-center text-success">
                <ArrowUpRight className="mr-1 size-3" />
                +{stats.newCompaniesThisMonth}
              </span>
              <span className="ml-1">this month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Users
            </CardTitle>
            <Users className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <span className="flex items-center text-success">
                <ArrowUpRight className="mr-1 size-3" />
                +156
              </span>
              <span className="ml-1">this month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Monthly Revenue
            </CardTitle>
            <DollarSign className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.monthlyRevenue.toLocaleString()}</div>
            <div className="flex items-center text-xs text-muted-foreground">
              <span className="flex items-center text-success">
                <ArrowUpRight className="mr-1 size-3" />
                +{stats.revenueGrowth}%
              </span>
              <span className="ml-1">vs last month</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending Approvals
            </CardTitle>
            <Clock className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingApprovals}</div>
            <div className="text-xs text-muted-foreground">
              <Link href="/admin/companies/pending" className="text-primary hover:underline">
                Review pending requests
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Companies */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Companies</CardTitle>
              <CardDescription>Latest registered businesses</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/companies">
                View all
                <ArrowUpRight className="ml-1 size-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentCompanies.map((company) => (
                <div
                  key={company.id}
                  className="flex items-center justify-between gap-4 rounded-lg border p-3"
                >
                  <div className="flex items-center gap-3">
                    <Avatar className="size-10">
                      <AvatarFallback className="bg-primary/10 text-primary text-sm">
                        {company.name.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{company.name}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="capitalize">{company.type}</span>
                        <span>-</span>
                        <span>{company.users} users</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge
                      variant={company.status === 'active' ? 'default' : 'secondary'}
                      className={company.status === 'active' ? 'bg-success text-success-foreground' : ''}
                    >
                      {company.status}
                    </Badge>
                    <Badge variant="outline" className="capitalize">
                      {company.plan}
                    </Badge>
                    <Button variant="ghost" size="icon" asChild>
                      <Link href={`/admin/companies/${company.id}`}>
                        <Eye className="size-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Subscription Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Subscription Plans</CardTitle>
            <CardDescription>Distribution by plan type</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {subscriptionBreakdown.map((plan) => (
              <div key={plan.plan} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{plan.plan}</span>
                  <span className="text-muted-foreground">{plan.count} companies</span>
                </div>
                <Progress value={plan.percentage} className="h-2" />
              </div>
            ))}
            <div className="pt-4 border-t">
              <Button variant="outline" className="w-full" asChild>
                <Link href="/admin/subscriptions">
                  <CreditCard className="mr-2 size-4" />
                  Manage Plans
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Active Ads */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Active Campaigns</CardTitle>
              <CardDescription>Current advertising campaigns</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/ads">
                View all
                <ArrowUpRight className="ml-1 size-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activeAds.map((ad) => (
                <div key={ad.id} className="flex items-center justify-between gap-4 rounded-lg border p-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Megaphone className="size-5" />
                    </div>
                    <div>
                      <p className="font-medium">{ad.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {ad.impressions.toLocaleString()} impressions - {ad.clicks} clicks
                      </p>
                    </div>
                  </div>
                  <Badge variant={ad.status === 'active' ? 'default' : 'secondary'}>
                    {ad.status}
                  </Badge>
                </div>
              ))}
              <Button variant="outline" className="w-full" asChild>
                <Link href="/admin/ads/new">
                  <Plus className="mr-2 size-4" />
                  Create New Ad
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest platform activity</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/users/activity">
                View all
                <ArrowUpRight className="ml-1 size-3" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
                    <Activity className="size-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm">
                      <span className="font-medium">{activity.action}</span>
                      <span className="text-muted-foreground"> - {activity.target}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
