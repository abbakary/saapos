'use client';

import { useState } from 'react';
import Link from 'next/link';
import { use } from 'react';
import {
  ArrowLeft,
  Edit,
  Power,
  Trash2,
  Users,
  Package,
  Receipt,
  DollarSign,
  Building2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  CreditCard,
  BarChart3,
  Settings,
  ExternalLink,
  MoreHorizontal,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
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
import { toast } from 'sonner';

// Mock company data
const mockCompany = {
  id: '1',
  name: 'Tech Solutions Inc.',
  email: 'admin@techsolutions.com',
  phone: '+1 (555) 123-4567',
  address: '123 Tech Street, Silicon Valley, CA 94000',
  taxId: 'TAX-123456789',
  type: 'retail',
  plan: 'pro',
  status: 'active',
  currency: 'USD',
  currencySymbol: '$',
  createdAt: '2024-01-15',
  subscriptionExpiry: '2025-01-15',
  stats: {
    users: 8,
    products: 245,
    transactions: 1250,
    revenue: 125600,
    customers: 450,
    suppliers: 25,
  },
};

const mockUsers = [
  { id: '1', name: 'John Admin', email: 'john@techsolutions.com', role: 'admin', lastLogin: '2 hours ago', status: 'active' },
  { id: '2', name: 'Sarah Manager', email: 'sarah@techsolutions.com', role: 'manager', lastLogin: '1 day ago', status: 'active' },
  { id: '3', name: 'Mike Cashier', email: 'mike@techsolutions.com', role: 'cashier', lastLogin: '3 hours ago', status: 'active' },
  { id: '4', name: 'Lisa Staff', email: 'lisa@techsolutions.com', role: 'cashier', lastLogin: '1 week ago', status: 'inactive' },
];

const mockTransactions = [
  { id: '1', number: 'TXN-001', customer: 'Walk-in', amount: 250, status: 'completed', date: '2024-02-10' },
  { id: '2', number: 'TXN-002', customer: 'John Doe', amount: 1200, status: 'completed', date: '2024-02-10' },
  { id: '3', number: 'TXN-003', customer: 'Jane Smith', amount: 450, status: 'pending', date: '2024-02-09' },
  { id: '4', number: 'TXN-004', customer: 'Bob Wilson', amount: 890, status: 'completed', date: '2024-02-09' },
];

const mockBilling = [
  { id: '1', date: '2024-02-01', description: 'Pro Plan - Monthly', amount: 79, status: 'paid' },
  { id: '2', date: '2024-01-01', description: 'Pro Plan - Monthly', amount: 79, status: 'paid' },
  { id: '3', date: '2023-12-01', description: 'Basic Plan - Monthly', amount: 29, status: 'paid' },
];

const businessTypeLabels: Record<string, string> = {
  retail: 'Retail Store',
  pharmacy: 'Pharmacy',
  building: 'Building Materials',
  wholesale: 'Wholesale',
};

export default function CompanyDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [activeTab, setActiveTab] = useState('overview');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [suspendDialogOpen, setSuspendDialogOpen] = useState(false);

  const handleSuspend = () => {
    toast.success(`Company ${mockCompany.status === 'active' ? 'suspended' : 'activated'} successfully`);
    setSuspendDialogOpen(false);
  };

  const handleDelete = () => {
    toast.success('Company deleted successfully');
    setDeleteDialogOpen(false);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/admin/companies">
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <div className="flex items-center gap-4">
            <Avatar className="size-16">
              <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                {mockCompany.name.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold">{mockCompany.name}</h1>
                <Badge variant={mockCompany.status === 'active' ? 'default' : 'secondary'} className={mockCompany.status === 'active' ? 'bg-success text-success-foreground' : ''}>
                  {mockCompany.status}
                </Badge>
              </div>
              <p className="text-muted-foreground">
                {businessTypeLabels[mockCompany.type]} | {mockCompany.plan.toUpperCase()} Plan
              </p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link href={`/admin/companies/${id}/edit`}>
              <Edit className="mr-2 size-4" />
              Edit
            </Link>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSuspendDialogOpen(true)}>
                <Power className="mr-2 size-4" />
                {mockCompany.status === 'active' ? 'Suspend' : 'Activate'}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => setDeleteDialogOpen(true)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 size-4" />
                Delete Company
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Users</CardTitle>
            <Users className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockCompany.stats.users}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Products</CardTitle>
            <Package className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockCompany.stats.products}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Transactions</CardTitle>
            <Receipt className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockCompany.stats.transactions.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Revenue</CardTitle>
            <DollarSign className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${mockCompany.stats.revenue.toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="billing">Billing</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Company Details */}
            <Card>
              <CardHeader>
                <CardTitle>Company Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <Building2 className="size-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Business Type</p>
                    <p className="font-medium">{businessTypeLabels[mockCompany.type]}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="size-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium">{mockCompany.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="size-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <p className="font-medium">{mockCompany.phone}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="size-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Address</p>
                    <p className="font-medium">{mockCompany.address}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Calendar className="size-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Registered On</p>
                    <p className="font-medium">{mockCompany.createdAt}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Subscription Details */}
            <Card>
              <CardHeader>
                <CardTitle>Subscription</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Current Plan</p>
                    <p className="font-medium capitalize">{mockCompany.plan}</p>
                  </div>
                  <Badge variant="outline" className="capitalize">{mockCompany.plan}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Currency</p>
                    <p className="font-medium">{mockCompany.currency} ({mockCompany.currencySymbol})</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Subscription Expires</p>
                    <p className="font-medium">{mockCompany.subscriptionExpiry}</p>
                  </div>
                </div>
                <div className="pt-4 border-t">
                  <Button variant="outline" className="w-full">
                    <CreditCard className="mr-2 size-4" />
                    Manage Subscription
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Button variant="outline" className="h-auto flex-col gap-2 py-4">
                  <BarChart3 className="size-5" />
                  <span>View Analytics</span>
                </Button>
                <Button variant="outline" className="h-auto flex-col gap-2 py-4">
                  <Users className="size-5" />
                  <span>Manage Users</span>
                </Button>
                <Button variant="outline" className="h-auto flex-col gap-2 py-4">
                  <Settings className="size-5" />
                  <span>Settings</span>
                </Button>
                <Button variant="outline" className="h-auto flex-col gap-2 py-4">
                  <ExternalLink className="size-5" />
                  <span>Login as Admin</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="mt-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Users</CardTitle>
                <CardDescription>{mockUsers.length} users in this company</CardDescription>
              </div>
              <Button size="sm">Add User</Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{user.name}</p>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                        </div>
                      </TableCell>
                      <TableCell className="capitalize">{user.role}</TableCell>
                      <TableCell>{user.lastLogin}</TableCell>
                      <TableCell>
                        <Badge variant={user.status === 'active' ? 'default' : 'secondary'}>
                          {user.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="mt-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>Latest transactions from this company</CardDescription>
              </div>
              <Button variant="outline" size="sm">View All</Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transaction</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockTransactions.map((txn) => (
                    <TableRow key={txn.id}>
                      <TableCell className="font-medium">{txn.number}</TableCell>
                      <TableCell>{txn.customer}</TableCell>
                      <TableCell>${txn.amount}</TableCell>
                      <TableCell>
                        <Badge variant={txn.status === 'completed' ? 'default' : 'secondary'}>
                          {txn.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{txn.date}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="billing" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Billing History</CardTitle>
              <CardDescription>Payment history for this company</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockBilling.map((bill) => (
                    <TableRow key={bill.id}>
                      <TableCell>{bill.date}</TableCell>
                      <TableCell>{bill.description}</TableCell>
                      <TableCell>${bill.amount}</TableCell>
                      <TableCell>
                        <Badge variant="default" className="bg-success text-success-foreground">
                          {bill.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Suspend Dialog */}
      <Dialog open={suspendDialogOpen} onOpenChange={setSuspendDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {mockCompany.status === 'active' ? 'Suspend Company' : 'Activate Company'}
            </DialogTitle>
            <DialogDescription>
              {mockCompany.status === 'active'
                ? 'This will prevent all users from accessing the platform. The company data will be preserved.'
                : 'This will allow all users to access the platform again.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSuspendDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant={mockCompany.status === 'active' ? 'destructive' : 'default'}
              onClick={handleSuspend}
            >
              {mockCompany.status === 'active' ? 'Suspend' : 'Activate'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Company</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this company? This action cannot be undone and will permanently remove all data including users, products, and transactions.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete Company
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
