"use client"

import { useState, useEffect } from "react"
import { ProductGrid } from "@/components/pos/product-grid"
import { Cart } from "@/components/pos/cart"
import { PaymentPanel } from "@/components/pos/payment-panel"
import { usePOSStore } from "@/lib/stores/pos-store"
import { useAuthStore } from "@/lib/stores/auth-store"
import { mockProducts, mockCategories } from "@/lib/db/mock-data"
import type { Product, Category } from "@/lib/types"

type POSView = "products" | "payment"

export default function POSPage() {
  const [view, setView] = useState<POSView>("products")
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const { company } = useAuthStore()
  const { clearCart, items } = usePOSStore()

  useEffect(() => {
    // Filter products and categories based on company
    const companyId = company?.id || "company-1"
    setProducts(mockProducts.filter((p) => p.companyId === companyId))
    setCategories(mockCategories.filter((c) => c.companyId === companyId))
  }, [company])

  const handleComplete = () => {
    clearCart()
    setView("products")
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      {/* Left Panel - Products or Payment */}
      <div className="flex-1 overflow-hidden border-r bg-background">
        {view === "products" ? (
          <ProductGrid products={products} categories={categories} />
        ) : (
          <PaymentPanel onComplete={handleComplete} onBack={() => setView("products")} />
        )}
      </div>

      {/* Right Panel - Cart */}
      <div className="flex w-80 flex-col lg:w-96">
        <Cart />
        
        {/* Checkout Button */}
        {view === "products" && items.length > 0 && (
          <div className="border-t p-3">
            <button
              onClick={() => setView("payment")}
              className="w-full rounded-lg bg-primary py-4 text-lg font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Proceed to Payment
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
