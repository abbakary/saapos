"use client"

import { useState } from "react"
import { Delete, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

interface NumpadProps {
  onSubmit: (value: number) => void
  label?: string
  placeholder?: string
  currency?: string
}

export function Numpad({ onSubmit, label = "Enter Amount", placeholder = "0.00", currency = "$" }: NumpadProps) {
  const [value, setValue] = useState("")

  const handleNumberClick = (num: string) => {
    if (num === "." && value.includes(".")) return
    if (num === "." && value === "") {
      setValue("0.")
      return
    }
    setValue((prev) => prev + num)
  }

  const handleBackspace = () => {
    setValue((prev) => prev.slice(0, -1))
  }

  const handleClear = () => {
    setValue("")
  }

  const handleSubmit = () => {
    const numValue = parseFloat(value)
    if (!isNaN(numValue) && numValue > 0) {
      onSubmit(numValue)
      setValue("")
    }
  }

  const buttons = [
    { label: "7", value: "7", className: "" },
    { label: "8", value: "8", className: "" },
    { label: "9", value: "9", className: "" },
    { label: "QTY", value: "qty", className: "bg-muted text-xs font-medium" },
    { label: "4", value: "4", className: "" },
    { label: "5", value: "5", className: "" },
    { label: "6", value: "6", className: "" },
    { label: `${currency}50`, value: "50", className: "bg-muted text-xs font-medium", isQuick: true },
    { label: "1", value: "1", className: "" },
    { label: "2", value: "2", className: "" },
    { label: "3", value: "3", className: "" },
    { label: `${currency}100`, value: "100", className: "bg-muted text-xs font-medium", isQuick: true },
    { label: "0", value: "0", className: "" },
    { label: "00", value: "00", className: "" },
    { label: ".", value: ".", className: "" },
    { label: `${currency}200`, value: "200", className: "bg-muted text-xs font-medium", isQuick: true },
  ]

  return (
    <div className="flex flex-col gap-2 p-3">
      <p className="text-sm font-medium text-muted-foreground">{label}</p>
      
      {/* Display */}
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg text-muted-foreground">
          {currency}
        </span>
        <Input
          type="text"
          value={value}
          onChange={(e) => {
            const val = e.target.value.replace(/[^0-9.]/g, "")
            if ((val.match(/\./g) || []).length <= 1) {
              setValue(val)
            }
          }}
          placeholder={placeholder}
          className="h-12 pl-8 text-right text-2xl font-bold"
        />
      </div>

      {/* Numpad Grid */}
      <div className="grid grid-cols-4 gap-1.5">
        {buttons.map((btn) => (
          <Button
            key={btn.label}
            variant="outline"
            className={cn(
              "h-12 text-lg font-semibold",
              btn.className
            )}
            onClick={() => {
              if (btn.isQuick) {
                setValue(btn.value)
              } else if (btn.value === "qty") {
                // Could open quantity modal
              } else {
                handleNumberClick(btn.value)
              }
            }}
          >
            {btn.label}
          </Button>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-3 gap-1.5">
        <Button
          variant="outline"
          className="h-12"
          onClick={handleClear}
        >
          Clear
        </Button>
        <Button
          variant="outline"
          className="h-12"
          onClick={handleBackspace}
        >
          <Delete className="h-5 w-5" />
        </Button>
        <Button
          className="h-12 bg-success text-success-foreground hover:bg-success/90"
          onClick={handleSubmit}
          disabled={!value || parseFloat(value) <= 0}
        >
          <Check className="h-5 w-5" />
        </Button>
      </div>
    </div>
  )
}
