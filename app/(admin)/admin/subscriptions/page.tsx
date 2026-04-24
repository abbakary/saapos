'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Edit,
  Trash2,
  Check,
  Users,
  Package,
  MapPin,
  DollarSign,
  MoreHorizontal,
  ArrowUpRight,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Field, FieldLabel, FieldGroup } from '@/components/ui/field';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

// Mock subscription plans
const mockPlans = [
  {
    id: '1',
    name: 'Free',
    price: 0,
    billingCycle: 'monthly',
    features: ['1 user', '100 products', '1 location', 'Basic reports', 'Email support'],
    maxUsers: 1,
    maxProducts: 100,
    maxLocations: 1,
    subscribers: 21,
    isActive: true,
    isPopular: false,
  },
  {
    id: '2',
    name: 'Basic',
    price: 29,
    billingCycle: 'monthly',
    features: ['3 users', '500 products', '1 location', 'Standard reports', 'Priority email support', 'Inventory alerts'],
    maxUsers: 3,
    maxProducts: 500,
    maxLocations: 1,
    subscribers: 42,
    isActive: true,
    isPopular: false,
  },
  {
    id: '3',
    name: 'Pro',
    price: 79,
    billingCycle: 'monthly',
    features: ['10 users', 'Unlimited products', '3 locations', 'Advanced reports', 'Priority support', 'API access', 'Custom branding'],
    maxUsers: 10,
    maxProducts: -1,
    maxLocations: 3,
    subscribers: 65,
    isActive: true,
    isPopular: true,
  },
  {
    id: '4',
    name: 'Enterprise',
    price: 199,
    billingCycle: 'monthly',
    features: ['Unlimited users', 'Unlimited products', 'Unlimited locations', 'Custom reports', '24/7 support', 'API access', 'White-label', 'Dedicated account manager'],
    maxUsers: -1,
    maxProducts: -1,
    maxLocations: -1,
    subscribers: 28,
    isActive: true,
    isPopular: false,
  },
];

const stats = {
  totalRevenue: 12580,
  activeSubscribers: 135,
  churnRate: 2.3,
  avgRevenue: 93,
};

export default function SubscriptionsPage() {
  const [plans, setPlans] = useState(mockPlans);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<typeof mockPlans[0] | null>(null);

  const handleEdit = (plan: typeof mockPlans[0]) => {
    setSelectedPlan(plan);
    setEditDialogOpen(true);
  };

  const handleDelete = (plan: typeof mockPlans[0]) => {
    setSelectedPlan(plan);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (selectedPlan) {
      setPlans(plans.filter(p => p.id !== selectedPlan.id));
      toast.success(`${selectedPlan.name} plan deleted`);
      setDeleteDialogOpen(false);
      setSelectedPlan(null);
    }
  };

  const togglePlanStatus = (planId: string) => {
    setPlans(plans.map(p =>
      p.id === planId ? { ...p, isActive: !p.isActive } : p
    ));
    toast.success('Plan status updated');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Subscription Plans</h1>
          <p className="text-muted-foreground">
            Manage pricing plans and features for your platform
          </p>
        </div>
        <Button>
          <Plus className="mr-2 size-4" />
          Create Plan
        </Button>
      </div>

      {/* Revenue Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Monthly Revenue</CardTitle>
            <DollarSign className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-success flex items-center">
              <ArrowUpRight className="size-3 mr-1" /> +15% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Active Subscribers</CardTitle>
            <Users className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeSubscribers}</div>
            <p className="text-xs text-muted-foreground">Across all plans</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Revenue / User</CardTitle>
            <DollarSign className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats.avgRevenue}</div>
            <p className="text-xs text-muted-foreground">Per month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Churn Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.churnRate}%</div>
            <p className="text-xs text-success flex items-center">
              <ArrowUpRight className="size-3 mr-1 rotate-180" /> Down from 3.1%
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Plans Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {plans.map((plan) => (
          <Card key={plan.id} className={`relative ${plan.isPopular ? 'border-primary' : ''}`}>
            {plan.isPopular && (
              <Badge className="absolute -top-2.5 left-1/2 -translate-x-1/2">
                Most Popular
              </Badge>
            )}
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{plan.name}</CardTitle>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="size-8">
                      <MoreHorizontal className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => handleEdit(plan)}>
                      <Edit className="mr-2 size-4" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => togglePlanStatus(plan.id)}>
                      {plan.isActive ? 'Deactivate' : 'Activate'}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleDelete(plan)}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="mr-2 size-4" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold">${plan.price}</span>
                <span className="text-muted-foreground">/{plan.billingCycle}</span>
              </div>
              <CardDescription>
                {plan.subscribers} active subscribers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-2 text-sm">
                    <Check className="size-4 text-success shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter className="flex items-center justify-between border-t pt-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="size-4" />
                {plan.maxUsers === -1 ? 'Unlimited' : plan.maxUsers}
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Package className="size-4" />
                {plan.maxProducts === -1 ? 'Unlimited' : plan.maxProducts}
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="size-4" />
                {plan.maxLocations === -1 ? 'Unlimited' : plan.maxLocations}
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* Quick Links */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="hover:bg-accent/50 transition-colors cursor-pointer" asChild>
          <Link href="/admin/subscriptions/billing">
            <CardHeader>
              <CardTitle className="text-base">Billing History</CardTitle>
              <CardDescription>View all payment transactions</CardDescription>
            </CardHeader>
          </Link>
        </Card>
        <Card className="hover:bg-accent/50 transition-colors cursor-pointer" asChild>
          <Link href="/admin/subscriptions/revenue">
            <CardHeader>
              <CardTitle className="text-base">Revenue Analytics</CardTitle>
              <CardDescription>Track revenue trends and forecasts</CardDescription>
            </CardHeader>
          </Link>
        </Card>
        <Card className="hover:bg-accent/50 transition-colors cursor-pointer">
          <CardHeader>
            <CardTitle className="text-base">Upgrade Requests</CardTitle>
            <CardDescription>3 pending upgrade requests</CardDescription>
          </CardHeader>
        </Card>
      </div>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Plan: {selectedPlan?.name}</DialogTitle>
            <DialogDescription>
              Update the plan details and pricing
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <Field>
              <FieldLabel>Plan Name</FieldLabel>
              <Input defaultValue={selectedPlan?.name} />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel>Price ($)</FieldLabel>
                <Input type="number" defaultValue={selectedPlan?.price} />
              </Field>
              <Field>
                <FieldLabel>Max Users</FieldLabel>
                <Input type="number" defaultValue={selectedPlan?.maxUsers === -1 ? '' : selectedPlan?.maxUsers} placeholder="Unlimited" />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Field>
                <FieldLabel>Max Products</FieldLabel>
                <Input type="number" defaultValue={selectedPlan?.maxProducts === -1 ? '' : selectedPlan?.maxProducts} placeholder="Unlimited" />
              </Field>
              <Field>
                <FieldLabel>Max Locations</FieldLabel>
                <Input type="number" defaultValue={selectedPlan?.maxLocations === -1 ? '' : selectedPlan?.maxLocations} placeholder="Unlimited" />
              </Field>
            </div>
            <div className="flex items-center justify-between">
              <FieldLabel>Mark as Popular</FieldLabel>
              <Switch defaultChecked={selectedPlan?.isPopular} />
            </div>
          </FieldGroup>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => {
              toast.success('Plan updated successfully');
              setEditDialogOpen(false);
            }}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Plan</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the {selectedPlan?.name} plan? This will affect {selectedPlan?.subscribers} subscribers.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete Plan
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
