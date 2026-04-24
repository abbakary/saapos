'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  DollarSign,
  Download,
  CreditCard,
  AlertTriangle,
  Clock,
  CheckCircle,
  Plus,
  Receipt,
  User,
  Calendar,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldLabel, FieldGroup } from '@/components/ui/field';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { useAuthStore } from '@/lib/stores/auth-store';
import { db } from '@/lib/db/dexie';
import { toast } from 'sonner';

// Mock debts for demo
const mockReceivables = [
  { id: '1', customerName: 'John Smith', transactionNumber: 'TXN-00015', originalAmount: 500, paidAmount: 200, remainingAmount: 300, dueDate: '2024-02-20', status: 'partial' },
  { id: '2', customerName: 'Sarah Johnson', transactionNumber: 'TXN-00018', originalAmount: 800, paidAmount: 0, remainingAmount: 800, dueDate: '2024-02-25', status: 'pending' },
  { id: '3', customerName: 'Mike Williams', transactionNumber: 'TXN-00012', originalAmount: 350, paidAmount: 350, remainingAmount: 0, dueDate: '2024-02-15', status: 'paid' },
  { id: '4', customerName: 'Emma Brown', transactionNumber: 'TXN-00020', originalAmount: 1200, paidAmount: 600, remainingAmount: 600, dueDate: '2024-02-10', status: 'overdue' },
];

const mockPayables = [
  { id: '1', supplierName: 'Tech Distributors Inc', orderNumber: 'PO-00005', originalAmount: 2500, paidAmount: 1000, remainingAmount: 1500, dueDate: '2024-02-28', status: 'partial' },
  { id: '2', supplierName: 'Fashion Wholesale Co', orderNumber: 'PO-00008', originalAmount: 1800, paidAmount: 0, remainingAmount: 1800, dueDate: '2024-03-05', status: 'pending' },
];

const statusColors: Record<string, string> = {
  pending: 'bg-warning text-warning-foreground',
  partial: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  paid: 'bg-success text-success-foreground',
  overdue: 'bg-destructive text-destructive-foreground',
};

export default function CreditsPage() {
  const { company } = useAuthStore();
  const [activeTab, setActiveTab] = useState('receivables');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [selectedDebt, setSelectedDebt] = useState<typeof mockReceivables[0] | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const filteredReceivables = mockReceivables.filter((debt) => {
    const matchesSearch = debt.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      debt.transactionNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || debt.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredPayables = mockPayables.filter((debt) => {
    const matchesSearch = debt.supplierName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      debt.orderNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || debt.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const receivablesStats = {
    total: mockReceivables.reduce((sum, d) => sum + d.remainingAmount, 0),
    pending: mockReceivables.filter(d => d.status === 'pending' || d.status === 'partial').length,
    overdue: mockReceivables.filter(d => d.status === 'overdue').length,
  };

  const payablesStats = {
    total: mockPayables.reduce((sum, d) => sum + d.remainingAmount, 0),
    pending: mockPayables.filter(d => d.status === 'pending' || d.status === 'partial').length,
  };

  const handleRecordPayment = (debt: typeof mockReceivables[0]) => {
    setSelectedDebt(debt);
    setPaymentAmount('');
    setPaymentDialogOpen(true);
  };

  const confirmPayment = () => {
    const amount = parseFloat(paymentAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    if (amount > (selectedDebt?.remainingAmount || 0)) {
      toast.error('Amount exceeds remaining balance');
      return;
    }
    toast.success(`Payment of ${company?.currencySymbol}${amount} recorded successfully`);
    setPaymentDialogOpen(false);
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid gap-4 sm:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Credits & Debts</h1>
          <p className="text-muted-foreground">Manage customer receivables and supplier payables</p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 size-4" />
          Export Report
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Receivables</CardTitle>
            <DollarSign className="size-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">
              {company?.currencySymbol}{receivablesStats.total.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">{receivablesStats.pending} pending</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Overdue Receivables</CardTitle>
            <AlertTriangle className="size-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{receivablesStats.overdue}</div>
            <p className="text-xs text-muted-foreground">Need follow-up</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Payables</CardTitle>
            <CreditCard className="size-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">
              {company?.currencySymbol}{payablesStats.total.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">{payablesStats.pending} pending</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Net Position</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${receivablesStats.total - payablesStats.total >= 0 ? 'text-success' : 'text-destructive'}`}>
              {company?.currencySymbol}{(receivablesStats.total - payablesStats.total).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Receivables - Payables</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="receivables">
            Customer Receivables ({mockReceivables.length})
          </TabsTrigger>
          <TabsTrigger value="payables">
            Supplier Payables ({mockPayables.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="receivables" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Customer Receivables</CardTitle>
              <CardDescription>Money owed to you by customers</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center mb-4">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search by customer or transaction..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[130px]">
                    <Filter className="mr-2 size-4" />
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="partial">Partial</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                    <SelectItem value="paid">Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Customer</TableHead>
                      <TableHead>Transaction</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Progress</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredReceivables.map((debt) => (
                      <TableRow key={debt.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className="size-8">
                              <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                {debt.customerName.split(' ').map(n => n[0]).join('')}
                              </AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{debt.customerName}</span>
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-sm">{debt.transactionNumber}</TableCell>
                        <TableCell className="text-right">
                          <div>
                            <p className="font-medium">{company?.currencySymbol}{debt.remainingAmount}</p>
                            <p className="text-xs text-muted-foreground">
                              of {company?.currencySymbol}{debt.originalAmount}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="w-24">
                            <Progress
                              value={(debt.paidAmount / debt.originalAmount) * 100}
                              className="h-2"
                            />
                            <p className="text-xs text-muted-foreground mt-1">
                              {Math.round((debt.paidAmount / debt.originalAmount) * 100)}% paid
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Calendar className="size-3 text-muted-foreground" />
                            <span className="text-sm">{debt.dueDate}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={statusColors[debt.status]}>
                            {debt.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="size-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Eye className="mr-2 size-4" />
                                View Details
                              </DropdownMenuItem>
                              {debt.status !== 'paid' && (
                                <DropdownMenuItem onClick={() => handleRecordPayment(debt)}>
                                  <Plus className="mr-2 size-4" />
                                  Record Payment
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem>
                                <Receipt className="mr-2 size-4" />
                                Send Reminder
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payables" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Supplier Payables</CardTitle>
              <CardDescription>Money you owe to suppliers</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center mb-4">
                <div className="relative flex-1">
                  <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search by supplier or order..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>

              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Supplier</TableHead>
                      <TableHead>Order #</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                      <TableHead>Progress</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="w-12"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPayables.map((debt) => (
                      <TableRow key={debt.id}>
                        <TableCell>
                          <span className="font-medium">{debt.supplierName}</span>
                        </TableCell>
                        <TableCell className="font-mono text-sm">{debt.orderNumber}</TableCell>
                        <TableCell className="text-right">
                          <div>
                            <p className="font-medium">{company?.currencySymbol}{debt.remainingAmount}</p>
                            <p className="text-xs text-muted-foreground">
                              of {company?.currencySymbol}{debt.originalAmount}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="w-24">
                            <Progress
                              value={(debt.paidAmount / debt.originalAmount) * 100}
                              className="h-2"
                            />
                            <p className="text-xs text-muted-foreground mt-1">
                              {Math.round((debt.paidAmount / debt.originalAmount) * 100)}% paid
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Calendar className="size-3 text-muted-foreground" />
                            <span className="text-sm">{debt.dueDate}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={statusColors[debt.status]}>
                            {debt.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="size-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Eye className="mr-2 size-4" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Plus className="mr-2 size-4" />
                                Make Payment
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Payment Dialog */}
      <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>
              Record a payment for {selectedDebt?.customerName}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup>
            <div className="bg-muted/50 p-4 rounded-lg space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Original Amount</span>
                <span>{company?.currencySymbol}{selectedDebt?.originalAmount}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Already Paid</span>
                <span>{company?.currencySymbol}{selectedDebt?.paidAmount}</span>
              </div>
              <div className="flex justify-between font-medium border-t pt-2">
                <span>Remaining Balance</span>
                <span>{company?.currencySymbol}{selectedDebt?.remainingAmount}</span>
              </div>
            </div>
            <Field>
              <FieldLabel>Payment Amount</FieldLabel>
              <Input
                type="number"
                placeholder={`Max: ${company?.currencySymbol}${selectedDebt?.remainingAmount}`}
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
              />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPaymentDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={confirmPayment}>
              Record Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
