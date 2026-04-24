"use client"

import { useState, useMemo } from "react"
import { Search, Grid3X3, List, Package } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { usePOSStore } from "@/lib/stores/pos-store"
import { useAuthStore } from "@/lib/stores/auth-store"
import { useBusinessFeatures } from "@/lib/hooks/use-business-features"
import type { Product, Category } from "@/lib/types"

interface ProductGridProps {
  products: Product[]
  categories: Category[]
}

export function ProductGrid({ products, categories }: ProductGridProps) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const { addItem } = usePOSStore()
  const { company } = useAuthStore()
  const features = useBusinessFeatures()

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.barcode?.toLowerCase().includes(searchQuery.toLowerCase())
      
      const matchesCategory = !selectedCategory || product.categoryId === selectedCategory
      const isActive = product.isActive
      
      return matchesSearch && matchesCategory && isActive
    })
  }, [products, searchQuery, selectedCategory])

  const handleProductClick = (product: Product) => {
    addItem({
      productId: product.id,
      name: product.name,
      sku: product.sku,
      price: product.sellingPrice,
      quantity: 1,
      unit: product.unit,
      taxRate: product.taxRate,
      discount: 0,
    })
  }

  const getStockStatus = (product: Product) => {
    if (product.quantity <= 0) return { status: "out", label: "Out of Stock", className: "bg-destructive text-destructive-foreground" }
    if (product.quantity <= product.alertQuantity) return { status: "low", label: "Low Stock", className: "bg-warning text-warning-foreground" }
    return { status: "ok", label: "In Stock", className: "bg-success text-success-foreground" }
  }

  const isExpiringSoon = (product: Product) => {
    if (!features.expiryTracking || !product.expiryDate) return false
    const daysUntilExpiry = Math.ceil((new Date(product.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    return daysUntilExpiry <= 30 && daysUntilExpiry > 0
  }

  const isExpired = (product: Product) => {
    if (!features.expiryTracking || !product.expiryDate) return false
    return new Date(product.expiryDate) < new Date()
  }

  return (
    <div className="flex h-full flex-col">
      {/* Search and Filters */}
      <div className="flex items-center gap-2 border-b p-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name, SKU, or barcode..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-1 rounded-lg border p-1">
          <Button
            variant={viewMode === "grid" ? "secondary" : "ghost"}
            size="icon"
            className="h-8 w-8"
            onClick={() => setViewMode("grid")}
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "list" ? "secondary" : "ghost"}
            size="icon"
            className="h-8 w-8"
            onClick={() => setViewMode("list")}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Categories */}
      <ScrollArea className="border-b">
        <div className="flex gap-2 p-3">
          <Button
            variant={selectedCategory === null ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(null)}
          >
            All
          </Button>
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category.id)}
              className="whitespace-nowrap"
            >
              {category.name}
            </Button>
          ))}
        </div>
      </ScrollArea>

      {/* Products */}
      <ScrollArea className="flex-1">
        {filteredProducts.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-8 text-center text-muted-foreground">
            <Package className="h-12 w-12" />
            <p className="text-lg font-medium">No products found</p>
            <p className="text-sm">Try adjusting your search or category filter</p>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-2 gap-3 p-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filteredProducts.map((product) => {
              const stockStatus = getStockStatus(product)
              const expired = isExpired(product)
              const expiringSoon = isExpiringSoon(product)
              
              return (
                <button
                  key={product.id}
                  onClick={() => !expired && stockStatus.status !== "out" && handleProductClick(product)}
                  disabled={expired || stockStatus.status === "out"}
                  className={cn(
                    "group relative flex flex-col overflow-hidden rounded-lg border bg-card p-3 text-left transition-all hover:border-primary hover:shadow-md",
                    (expired || stockStatus.status === "out") && "cursor-not-allowed opacity-60"
                  )}
                >
                  {/* Stock/Expiry Badges */}
                  <div className="absolute right-2 top-2 flex flex-col gap-1">
                    {stockStatus.status !== "ok" && (
                      <Badge variant="secondary" className={cn("text-xs", stockStatus.className)}>
                        {stockStatus.label}
                      </Badge>
                    )}
                    {expired && (
                      <Badge variant="destructive" className="text-xs">
                        Expired
                      </Badge>
                    )}
                    {expiringSoon && !expired && (
                      <Badge variant="secondary" className="bg-warning text-warning-foreground text-xs">
                        Expiring Soon
                      </Badge>
                    )}
                  </div>

                  {/* Product Image Placeholder */}
                  <div className="mb-2 flex aspect-square items-center justify-center rounded-md bg-muted">
                    <Package className="h-8 w-8 text-muted-foreground" />
                  </div>

                  {/* Product Info */}
                  <div className="flex-1">
                    <p className="line-clamp-2 text-sm font-medium leading-tight">{product.name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{product.sku}</p>
                  </div>

                  {/* Price */}
                  <div className="mt-2 flex items-end justify-between">
                    <span className="text-lg font-bold text-primary">
                      {company?.currency || "$"}{product.sellingPrice.toFixed(2)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {product.quantity} {product.unit}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        ) : (
          <div className="divide-y">
            {filteredProducts.map((product) => {
              const stockStatus = getStockStatus(product)
              const expired = isExpired(product)
              const expiringSoon = isExpiringSoon(product)
              
              return (
                <button
                  key={product.id}
                  onClick={() => !expired && stockStatus.status !== "out" && handleProductClick(product)}
                  disabled={expired || stockStatus.status === "out"}
                  className={cn(
                    "flex w-full items-center gap-4 p-3 text-left transition-colors hover:bg-muted/50",
                    (expired || stockStatus.status === "out") && "cursor-not-allowed opacity-60"
                  )}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-md bg-muted">
                    <Package className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-medium">{product.name}</p>
                    <p className="text-sm text-muted-foreground">{product.sku}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {stockStatus.status !== "ok" && (
                      <Badge variant="secondary" className={cn("text-xs", stockStatus.className)}>
                        {stockStatus.label}
                      </Badge>
                    )}
                    {expiringSoon && !expired && (
                      <Badge variant="secondary" className="bg-warning text-warning-foreground text-xs">
                        Expiring
                      </Badge>
                    )}
                    {expired && (
                      <Badge variant="destructive" className="text-xs">
                        Expired
                      </Badge>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary">
                      {company?.currency || "$"}{product.sellingPrice.toFixed(2)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {product.quantity} {product.unit}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </ScrollArea>
    </div>
  )
}
