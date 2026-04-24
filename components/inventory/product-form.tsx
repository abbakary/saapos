"use client"

import { useState, useEffect } from "react"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field"
import { useAuthStore } from "@/lib/stores/auth-store"
import { useBusinessFeatures } from "@/lib/hooks/use-business-features"
import type { Product, Category, UnitType } from "@/lib/types"

interface ProductFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product?: Product | null
  categories: Category[]
  onSave: (product: Partial<Product>) => void
}

const unitOptions: { value: UnitType; label: string }[] = [
  { value: "piece", label: "Piece" },
  { value: "kg", label: "Kilogram" },
  { value: "g", label: "Gram" },
  { value: "l", label: "Liter" },
  { value: "ml", label: "Milliliter" },
  { value: "m", label: "Meter" },
  { value: "cm", label: "Centimeter" },
  { value: "box", label: "Box" },
  { value: "pack", label: "Pack" },
  { value: "dozen", label: "Dozen" },
]

export function ProductForm({
  open,
  onOpenChange,
  product,
  categories,
  onSave,
}: ProductFormProps) {
  const { company } = useAuthStore()
  const features = useBusinessFeatures()
  const currency = company?.currency || "$"
  const isEditing = !!product

  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    barcode: "",
    description: "",
    categoryId: "",
    costPrice: 0,
    sellingPrice: 0,
    quantity: 0,
    alertQuantity: 10,
    unit: "piece" as UnitType,
    taxRate: 0,
    expiryDate: "",
    batchNumber: "",
    manufacturer: "",
    isActive: true,
  })

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        sku: product.sku,
        barcode: product.barcode || "",
        description: product.description || "",
        categoryId: product.categoryId,
        costPrice: product.costPrice,
        sellingPrice: product.sellingPrice,
        quantity: product.quantity,
        alertQuantity: product.alertQuantity,
        unit: product.unit,
        taxRate: product.taxRate,
        expiryDate: product.expiryDate ? product.expiryDate.split("T")[0] : "",
        batchNumber: product.batchNumber || "",
        manufacturer: product.manufacturer || "",
        isActive: product.isActive,
      })
    } else {
      setFormData({
        name: "",
        sku: "",
        barcode: "",
        description: "",
        categoryId: categories[0]?.id || "",
        costPrice: 0,
        sellingPrice: 0,
        quantity: 0,
        alertQuantity: 10,
        unit: "piece",
        taxRate: 0,
        expiryDate: "",
        batchNumber: "",
        manufacturer: "",
        isActive: true,
      })
    }
  }, [product, categories])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave({
      ...formData,
      expiryDate: formData.expiryDate ? new Date(formData.expiryDate).toISOString() : undefined,
    })
    onOpenChange(false)
  }

  const generateSKU = () => {
    const prefix = formData.name.substring(0, 3).toUpperCase() || "PRD"
    const random = Math.random().toString(36).substring(2, 8).toUpperCase()
    setFormData((prev) => ({ ...prev, sku: `${prefix}-${random}` }))
  }

  const margin = formData.sellingPrice - formData.costPrice
  const marginPercent = formData.costPrice > 0 ? ((margin / formData.costPrice) * 100).toFixed(1) : "0"

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{isEditing ? "Edit Product" : "Add New Product"}</SheetTitle>
          <SheetDescription>
            {isEditing
              ? "Update the product information below"
              : "Fill in the product details to add it to your inventory"}
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="flex h-full flex-col">
          <ScrollArea className="flex-1 -mx-6 px-6">
            <div className="space-y-6 pb-8 pt-4">
              {/* Basic Info */}
              <div className="space-y-4">
                <h3 className="font-medium">Basic Information</h3>
                
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="name">Product Name *</FieldLabel>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="Enter product name"
                      required
                    />
                  </Field>
                </FieldGroup>

                <div className="grid grid-cols-2 gap-4">
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="sku">SKU *</FieldLabel>
                      <div className="flex gap-2">
                        <Input
                          id="sku"
                          value={formData.sku}
                          onChange={(e) => setFormData((prev) => ({ ...prev, sku: e.target.value }))}
                          placeholder="SKU-001"
                          required
                        />
                        <Button type="button" variant="outline" size="icon" onClick={generateSKU}>
                          <span className="text-xs">Gen</span>
                        </Button>
                      </div>
                    </Field>
                  </FieldGroup>

                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="barcode">Barcode</FieldLabel>
                      <Input
                        id="barcode"
                        value={formData.barcode}
                        onChange={(e) => setFormData((prev) => ({ ...prev, barcode: e.target.value }))}
                        placeholder="1234567890123"
                      />
                    </Field>
                  </FieldGroup>
                </div>

                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="category">Category *</FieldLabel>
                    <Select
                      value={formData.categoryId}
                      onValueChange={(value) => setFormData((prev) => ({ ...prev, categoryId: value }))}
                    >
                      <SelectTrigger id="category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>
                </FieldGroup>

                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="description">Description</FieldLabel>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                      placeholder="Product description..."
                      rows={3}
                    />
                  </Field>
                </FieldGroup>
              </div>

              <Separator />

              {/* Pricing */}
              <div className="space-y-4">
                <h3 className="font-medium">Pricing</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="costPrice">Cost Price ({currency}) *</FieldLabel>
                      <Input
                        id="costPrice"
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.costPrice}
                        onChange={(e) => setFormData((prev) => ({ ...prev, costPrice: parseFloat(e.target.value) || 0 }))}
                        required
                      />
                    </Field>
                  </FieldGroup>

                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="sellingPrice">Selling Price ({currency}) *</FieldLabel>
                      <Input
                        id="sellingPrice"
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.sellingPrice}
                        onChange={(e) => setFormData((prev) => ({ ...prev, sellingPrice: parseFloat(e.target.value) || 0 }))}
                        required
                      />
                    </Field>
                  </FieldGroup>
                </div>

                <div className="rounded-lg bg-muted p-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Margin</span>
                    <span className="font-medium">
                      {currency}{margin.toFixed(2)} ({marginPercent}%)
                    </span>
                  </div>
                </div>

                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="taxRate">Tax Rate (%)</FieldLabel>
                    <Input
                      id="taxRate"
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={formData.taxRate}
                      onChange={(e) => setFormData((prev) => ({ ...prev, taxRate: parseFloat(e.target.value) || 0 }))}
                    />
                  </Field>
                </FieldGroup>
              </div>

              <Separator />

              {/* Inventory */}
              <div className="space-y-4">
                <h3 className="font-medium">Inventory</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="quantity">Quantity *</FieldLabel>
                      <Input
                        id="quantity"
                        type="number"
                        min="0"
                        step={features.weightUnits || features.lengthUnits ? "0.01" : "1"}
                        value={formData.quantity}
                        onChange={(e) => setFormData((prev) => ({ ...prev, quantity: parseFloat(e.target.value) || 0 }))}
                        required
                      />
                    </Field>
                  </FieldGroup>

                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="unit">Unit *</FieldLabel>
                      <Select
                        value={formData.unit}
                        onValueChange={(value) => setFormData((prev) => ({ ...prev, unit: value as UnitType }))}
                      >
                        <SelectTrigger id="unit">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {unitOptions
                            .filter((u) => {
                              if (["kg", "g"].includes(u.value) && !features.weightUnits) return false
                              if (["m", "cm"].includes(u.value) && !features.lengthUnits) return false
                              return true
                            })
                            .map((unit) => (
                              <SelectItem key={unit.value} value={unit.value}>
                                {unit.label}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </Field>
                  </FieldGroup>
                </div>

                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="alertQuantity">Low Stock Alert Quantity</FieldLabel>
                    <Input
                      id="alertQuantity"
                      type="number"
                      min="0"
                      value={formData.alertQuantity}
                      onChange={(e) => setFormData((prev) => ({ ...prev, alertQuantity: parseInt(e.target.value) || 0 }))}
                    />
                  </Field>
                </FieldGroup>
              </div>

              {/* Expiry & Batch - Only for Pharmacy */}
              {features.expiryTracking && (
                <>
                  <Separator />
                  <div className="space-y-4">
                    <h3 className="font-medium">Batch & Expiry</h3>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <FieldGroup>
                        <Field>
                          <FieldLabel htmlFor="batchNumber">Batch Number</FieldLabel>
                          <Input
                            id="batchNumber"
                            value={formData.batchNumber}
                            onChange={(e) => setFormData((prev) => ({ ...prev, batchNumber: e.target.value }))}
                            placeholder="BATCH-001"
                          />
                        </Field>
                      </FieldGroup>

                      <FieldGroup>
                        <Field>
                          <FieldLabel htmlFor="expiryDate">Expiry Date</FieldLabel>
                          <Input
                            id="expiryDate"
                            type="date"
                            value={formData.expiryDate}
                            onChange={(e) => setFormData((prev) => ({ ...prev, expiryDate: e.target.value }))}
                          />
                        </Field>
                      </FieldGroup>
                    </div>

                    <FieldGroup>
                      <Field>
                        <FieldLabel htmlFor="manufacturer">Manufacturer</FieldLabel>
                        <Input
                          id="manufacturer"
                          value={formData.manufacturer}
                          onChange={(e) => setFormData((prev) => ({ ...prev, manufacturer: e.target.value }))}
                          placeholder="Manufacturer name"
                        />
                      </Field>
                    </FieldGroup>
                  </div>
                </>
              )}

              <Separator />

              {/* Status */}
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="isActive">Active Status</Label>
                  <p className="text-sm text-muted-foreground">
                    Inactive products won&apos;t appear in POS
                  </p>
                </div>
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, isActive: checked }))}
                />
              </div>
            </div>
          </ScrollArea>

          {/* Footer */}
          <div className="flex items-center gap-2 border-t pt-4">
            <Button type="button" variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              {isEditing ? "Update Product" : "Add Product"}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
