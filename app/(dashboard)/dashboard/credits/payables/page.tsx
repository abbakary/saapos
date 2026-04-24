"use client"

import { useState, useEffect } from "react"
import {
  Search,
  Filter,
  Download,
  MoreHorizontal,
  Eye,
  DollarSign,
  Clock,
  CheckCircle,
  AlertCircle,
  Building2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { useAuthStore } from "@/lib/stores/auth-store"
import type { Debt } from "@/lib/types"
import { mockSuppliers } from "@/lib/db/mock-data"

export default function PayablesPage() {
  const { company } = useAuthStore()
  const currency = company?.currencySymbol || "$"
  const [debts, setDebts] = useState<Debt[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [showPayDialog, setShowPayDialog] = useState(false)
  const [selectedDebt, setSelectedDebt] = useState<Debt | null>(null)
  const [paymentAmount, setPaymentAmount] = useState("")

  useEffect(() => {
    const companyId = company?.id || "company-1"
    const suppliers = mockSuppliers.filter(s => s.companyId === companyId)
    
    // Generate mock payables
    const mockPayables: Debt[] = suppliers
      .filter(s => s.currentDebt > 0)
      .map((supplier, index) => ({
        id: `payable-${index}`,
        companyId,
        type: 'payable' as const,
        entityType: 'supplier' as const,
        entityId: supplier.id,
        entityName: supplier.name,
        referenceType: 'purchase' as const,
        referenceId: `PO-${String(index + 1).padStart(5, '0')}`,
        referenceNumber: `PO-${String(index + 1).padStart(5, '0')}`,
        originalAmount: supplier.currentDebt,
        paidAmount: supplier.currentDebt * 0.3,
        remainingAmount: supplier.currentDebt * 0.7,
        dueDate: new Date(Date.now() + (index * 7 - 10) * 24 * 60 * 60 * 1000),
        status: index === 0 ? 'overdue' : 'pending' as Debt['status'],
        payments: [],
        syncStatus: 'synced' as const,
        createdAt: new Date(Date.now() - (30 - index * 5) * 24 * 60 * 60 * 1000),
        updatedAt: new Date(),
      }))
    
    setDebts(mockPayables)
  }, [company])

  const filteredDebts = debts.filter(debt => {
    const matchesSearch = debt.entityName.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || debt.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status: Debt["status"]) => {
    const styles = {
      pending: { variant: "outline" as const, icon: Clock },
      partial: { variant: "default" as const, icon: DollarSign },
      paid: { variant: "default" as const, icon: CheckCircle, className: "bg-green-500" },
      overdue: { variant: "destructive" as const, icon: AlertCircle },
      written_off: { variant: "secondary" as const, icon: AlertCircle },
    }
    const style = styles[status]
    const Icon = style.icon
    return (
      <Badge variant={style.variant} className={style.className}>
        <Icon className="mr-1 h-3 w-3" />
        {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
      </Badge>
    )
  }

  const stats = {
    totalPayables: debts.reduce((sum, d) => sum + d.remainingAmount, 0),
    overdueAmount: debts.filter(d => d.status === 'overdue').reduce((sum, d) => sum + d.remainingAmount, 0),
    suppliersCount: new Set(debts.map(d => d.entityId)).size,
    overdueCount: debts.filter(d => d.status === 'overdue').length,
  }

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Accounts Payable</h1>
          <p className="text-muted-foreground">Manage amounts owed to suppliers</p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Export Report
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Payables</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{currency}{stats.totalPayables.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Overdue</CardTitle>
            <AlertCircle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{currency}{stats.overdueAmount.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">{stats.overdueCount} invoices</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Suppliers</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.suppliersCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Due This Week</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currency}{(stats.totalPayables * 0.4).toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search suppliers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <Filter className="mr-2 h-4 w-4" />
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

      {/* Payables Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Supplier</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Original</TableHead>
                <TableHead className="text-right">Paid</TableHead>
                <TableHead className="text-right">Remaining</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDebts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">
                    No payables found
                  </TableCell>
                </TableRow>
              ) : (
                filteredDebts.map((debt) => (
                  <TableRow key={debt.id}>
                    <TableCell className="font-medium">{debt.entityName}</TableCell>
                    <TableCell>{debt.referenceNumber}</TableCell>
                    <TableCell>{getStatusBadge(debt.status)}</TableCell>
                    <TableCell className="text-right">{currency}{debt.originalAmount.toFixed(2)}</TableCell>
                    <TableCell className="text-right text-green-600">{currency}{debt.paidAmount.toFixed(2)}</TableCell>
                    <TableCell className="text-right text-destructive">{currency}{debt.remainingAmount.toFixed(2)}</TableCell>
                    <TableCell>
                      {debt.dueDate ? (
                        <span className={new Date(debt.dueDate) < new Date() ? "text-destructive" : ""}>
                          {new Date(debt.dueDate).toLocaleDateString()}
                        </span>
                      ) : "-"}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => { setSelectedDebt(debt); setShowPayDialog(true); }}>
                            <DollarSign className="mr-2 h-4 w-4" />
                            Record Payment
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Payment Dialog */}
      <Dialog open={showPayDialog} onOpenChange={setShowPayDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Record Payment</DialogTitle>
            <DialogDescription>
              Record a payment to {selectedDebt?.entityName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="rounded-lg bg-muted p-3">
              <div className="flex justify-between text-sm">
                <span>Outstanding Balance</span>
                <span className="font-bold text-destructive">
                  {currency}{selectedDebt?.remainingAmount.toFixed(2)}
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Payment Amount</Label>
              <Input
                id="amount"
                type="number"
                min="0"
                step="0.01"
                max={selectedDebt?.remainingAmount}
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder="Enter amount"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="method">Payment Method</Label>
              <Select defaultValue="cash">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cash">Cash</SelectItem>
                  <SelectItem value="bank">Bank Transfer</SelectItem>
                  <SelectItem value="cheque">Cheque</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPayDialog(false)}>Cancel</Button>
            <Button>Record Payment</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
