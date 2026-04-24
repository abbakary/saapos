"use client"

import { useState } from "react"
import {
  CreditCard,
  Banknote,
  Smartphone,
  Receipt,
  UserPlus,
  X,
  Check,
  ArrowLeft,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { usePOSStore } from "@/lib/stores/pos-store"
import { useAuthStore } from "@/lib/stores/auth-store"
import { useBusinessFeatures } from "@/lib/hooks/use-business-features"
import { Numpad } from "./numpad"
import type { PaymentMethod } from "@/lib/types"

interface PaymentPanelProps {
  onComplete: () => void
  onBack: () => void
}

export function PaymentPanel({ onComplete, onBack }: PaymentPanelProps) {
  const { total, payments, addPayment, removePayment, completeSale, items } = usePOSStore()
  const { company, user } = useAuthStore()
  const features = useBusinessFeatures()
  const currency = company?.currency || "$"
  
  const [activeMethod, setActiveMethod] = useState<PaymentMethod>("cash")
  const [showReceipt, setShowReceipt] = useState(false)
  const [showCreditDialog, setShowCreditDialog] = useState(false)
  const [customerName, setCustomerName] = useState("")
  const [customerPhone, setCustomerPhone] = useState("")
  
  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0)
  const remaining = total - totalPaid
  const change = totalPaid > total ? totalPaid - total : 0

  const paymentMethods: { method: PaymentMethod; label: string; icon: React.ReactNode }[] = [
    { method: "cash", label: "Cash", icon: <Banknote className="h-5 w-5" /> },
    { method: "card", label: "Card", icon: <CreditCard className="h-5 w-5" /> },
    { method: "mobile", label: "Mobile", icon: <Smartphone className="h-5 w-5" /> },
  ]

  if (features.creditSales) {
    paymentMethods.push({
      method: "credit",
      label: "Credit",
      icon: <UserPlus className="h-5 w-5" />,
    })
  }

  const handlePayment = (amount: number) => {
    if (activeMethod === "credit") {
      setShowCreditDialog(true)
      return
    }
    
    addPayment({
      method: activeMethod,
      amount: Math.min(amount, remaining),
      reference: undefined,
    })
  }

  const handleCreditSale = () => {
    if (!customerName.trim()) return
    
    addPayment({
      method: "credit",
      amount: remaining,
      reference: `Credit: ${customerName} - ${customerPhone}`,
    })
    setShowCreditDialog(false)
    setCustomerName("")
    setCustomerPhone("")
  }

  const handleComplete = async () => {
    if (remaining > 0.01) return
    
    try {
      await completeSale(user?.id || "")
      setShowReceipt(true)
    } catch (error) {
      console.error("Failed to complete sale:", error)
    }
  }

  const handlePrintReceipt = () => {
    // In a real app, this would trigger receipt printing
    setShowReceipt(false)
    onComplete()
  }

  if (items.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-8 text-center">
        <Receipt className="h-16 w-16 text-muted-foreground" />
        <p className="text-lg font-medium">No items in cart</p>
        <p className="text-muted-foreground">Add products to process a sale</p>
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Products
        </Button>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center gap-2 border-b p-3">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h2 className="text-lg font-semibold">Payment</h2>
      </div>

      {/* Amount Summary */}
      <div className="border-b bg-muted/30 p-4">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Total</span>
          <span className="text-2xl font-bold">{currency}{total.toFixed(2)}</span>
        </div>
        {totalPaid > 0 && (
          <>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Paid</span>
              <span className="text-success">{currency}{totalPaid.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {remaining > 0 ? "Remaining" : "Change"}
              </span>
              <span className={remaining > 0 ? "text-destructive" : "text-success"}>
                {currency}{Math.abs(remaining).toFixed(2)}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Payment Methods */}
      <Tabs value={activeMethod} onValueChange={(v) => setActiveMethod(v as PaymentMethod)} className="flex-1">
        <TabsList className="w-full justify-start gap-1 rounded-none border-b bg-transparent p-2">
          {paymentMethods.map(({ method, label, icon }) => (
            <TabsTrigger
              key={method}
              value={method}
              className="flex items-center gap-2 rounded-lg px-4 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              {icon}
              <span className="hidden sm:inline">{label}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {paymentMethods.map(({ method }) => (
          <TabsContent key={method} value={method} className="flex-1 p-0">
            <Numpad
              onSubmit={handlePayment}
              label={`Enter ${method.charAt(0).toUpperCase() + method.slice(1)} Amount`}
              currency={currency}
            />
          </TabsContent>
        ))}
      </Tabs>

      {/* Payments List */}
      {payments.length > 0 && (
        <div className="border-t">
          <div className="p-2">
            <p className="text-xs font-medium text-muted-foreground">Payments</p>
          </div>
          <div className="max-h-24 overflow-y-auto">
            {payments.map((payment, index) => (
              <div key={index} className="flex items-center justify-between px-3 py-1.5 text-sm">
                <div className="flex items-center gap-2">
                  <span className="capitalize">{payment.method}</span>
                  {payment.reference && (
                    <span className="text-xs text-muted-foreground">({payment.reference})</span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span>{currency}{payment.amount.toFixed(2)}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-muted-foreground hover:text-destructive"
                    onClick={() => removePayment(index)}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Complete Button */}
      <div className="border-t p-3">
        <Button
          className="h-14 w-full text-lg"
          onClick={handleComplete}
          disabled={remaining > 0.01}
        >
          <Check className="mr-2 h-5 w-5" />
          Complete Sale
          {change > 0 && <span className="ml-2">(Change: {currency}{change.toFixed(2)})</span>}
        </Button>
      </div>

      {/* Credit Sale Dialog */}
      <Dialog open={showCreditDialog} onOpenChange={setShowCreditDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Credit Sale</DialogTitle>
            <DialogDescription>
              Enter customer information for the credit sale
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="customerName">Customer Name *</Label>
              <Input
                id="customerName"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter customer name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="customerPhone">Phone Number</Label>
              <Input
                id="customerPhone"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="Enter phone number"
              />
            </div>
            <div className="rounded-lg bg-muted p-3">
              <div className="flex justify-between">
                <span>Credit Amount</span>
                <span className="font-bold">{currency}{remaining.toFixed(2)}</span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreditDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreditSale} disabled={!customerName.trim()}>
              Confirm Credit Sale
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Receipt Dialog */}
      <Dialog open={showReceipt} onOpenChange={setShowReceipt}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-center">Sale Complete</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-success/20">
              <Check className="h-8 w-8 text-success" />
            </div>
            <div>
              <p className="text-2xl font-bold">{currency}{total.toFixed(2)}</p>
              {change > 0 && (
                <p className="text-success">Change: {currency}{change.toFixed(2)}</p>
              )}
            </div>
            <Separator />
            <p className="text-sm text-muted-foreground">
              Transaction completed successfully
            </p>
          </div>
          <DialogFooter className="flex-col gap-2 sm:flex-col">
            <Button onClick={handlePrintReceipt} className="w-full">
              <Receipt className="mr-2 h-4 w-4" />
              Print Receipt
            </Button>
            <Button variant="outline" onClick={() => { setShowReceipt(false); onComplete(); }} className="w-full">
              New Sale
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
