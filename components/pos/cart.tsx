"use client"

import { Trash2, Plus, Minus, ShoppingCart, Percent, Tag } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { usePOSStore } from "@/lib/stores/pos-store"
import { useAuthStore } from "@/lib/stores/auth-store"
import { useBusinessFeatures } from "@/lib/hooks/use-business-features"

export function Cart() {
  const {
    items,
    updateQuantity,
    removeItem,
    updateItemDiscount,
    globalDiscount,
    setGlobalDiscount,
    globalDiscountType,
    setGlobalDiscountType,
    subtotal,
    discountAmount,
    taxAmount,
    total,
    clearCart,
  } = usePOSStore()
  const { company } = useAuthStore()
  const features = useBusinessFeatures()
  const currency = company?.currency || "$"

  return (
    <div className="flex h-full flex-col bg-card">
      {/* Header */}
      <div className="flex items-center justify-between border-b p-3">
        <div className="flex items-center gap-2">
          <ShoppingCart className="h-5 w-5" />
          <h2 className="font-semibold">Cart</h2>
          <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
            {items.length}
          </span>
        </div>
        {items.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clearCart} className="text-destructive hover:text-destructive">
            Clear
          </Button>
        )}
      </div>

      {/* Cart Items */}
      <ScrollArea className="flex-1">
        {items.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-8 text-center text-muted-foreground">
            <ShoppingCart className="h-12 w-12" />
            <p>Your cart is empty</p>
            <p className="text-sm">Add products to get started</p>
          </div>
        ) : (
          <div className="divide-y p-2">
            {items.map((item, index) => (
              <div key={`${item.productId}-${index}`} className="py-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium leading-tight line-clamp-2">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{item.sku}</p>
                    <p className="mt-1 text-sm text-primary">
                      {currency}{item.price.toFixed(2)} / {item.unit}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                    onClick={() => removeItem(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                {/* Quantity Controls */}
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex items-center rounded-lg border">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => updateQuantity(index, Math.max(0.01, item.quantity - 1))}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <Input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={item.quantity}
                      onChange={(e) => updateQuantity(index, Math.max(0.01, parseFloat(e.target.value) || 0.01))}
                      className="h-8 w-16 border-0 text-center [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => updateQuantity(index, item.quantity + 1)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  {/* Item Discount */}
                  {features.itemDiscounts && (
                    <div className="flex items-center gap-1">
                      <Tag className="h-3 w-3 text-muted-foreground" />
                      <Input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="0"
                        value={item.discount || ""}
                        onChange={(e) => updateItemDiscount(index, parseFloat(e.target.value) || 0)}
                        className="h-8 w-16 text-center text-sm"
                      />
                      <span className="text-xs text-muted-foreground">%</span>
                    </div>
                  )}

                  {/* Line Total */}
                  <div className="ml-auto text-right">
                    <span className="font-semibold">
                      {currency}{((item.price * item.quantity) * (1 - (item.discount || 0) / 100)).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Totals */}
      {items.length > 0 && (
        <div className="border-t p-3">
          {/* Global Discount */}
          <div className="mb-3 flex items-center gap-2">
            <Percent className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">Discount:</span>
            <Input
              type="number"
              min="0"
              step="0.01"
              value={globalDiscount || ""}
              onChange={(e) => setGlobalDiscount(parseFloat(e.target.value) || 0)}
              className="h-8 w-20 text-center"
            />
            <div className="flex rounded-lg border">
              <Button
                variant={globalDiscountType === "percentage" ? "secondary" : "ghost"}
                size="sm"
                className="h-8 rounded-r-none px-2"
                onClick={() => setGlobalDiscountType("percentage")}
              >
                %
              </Button>
              <Button
                variant={globalDiscountType === "fixed" ? "secondary" : "ghost"}
                size="sm"
                className="h-8 rounded-l-none px-2"
                onClick={() => setGlobalDiscountType("fixed")}
              >
                {currency}
              </Button>
            </div>
          </div>

          <Separator className="my-2" />

          {/* Summary */}
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{currency}{subtotal.toFixed(2)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-success">
                <span>Discount</span>
                <span>-{currency}{discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tax</span>
              <span>{currency}{taxAmount.toFixed(2)}</span>
            </div>
          </div>

          <Separator className="my-2" />

          <div className="flex items-center justify-between text-lg font-bold">
            <span>Total</span>
            <span className="text-primary">{currency}{total.toFixed(2)}</span>
          </div>
        </div>
      )}
    </div>
  )
}
