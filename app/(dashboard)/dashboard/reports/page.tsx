"use client"

import { useState } from "react"
import Link from "next/link"
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Package,
  ShoppingCart,
  Users,
  Calendar,
  Download,
  ArrowRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useAuthStore } from "@/lib/stores/auth-store"

export default function ReportsPage() {
  const { company } = useAuthStore()
  const currency = company?.currencySymbol || "$"
  const [dateRange, setDateRange] = useState("this_month")

  const reportCards = [
    {
      title: "Sales Report",
      description: "Detailed breakdown of sales transactions, revenue, and trends",
      icon: ShoppingCart,
      href: "/dashboard/reports/sales",
      stats: {
        primary: `${currency}45,231`,
        label: "Total Revenue",
        change: "+12.5%",
        trend: "up",
      },
    },
    {
      title: "Inventory Report",
      description: "Stock levels, movements, and valuation analysis",
      icon: Package,
      href: "/dashboard/reports/inventory",
      stats: {
        primary: "1,234",
        label: "Total Products",
        change: "23 low stock",
        trend: "warning",
      },
    },
    {
      title: "Financial Report",
      description: "Profit & loss, expenses, and financial summary",
      icon: DollarSign,
      href: "/dashboard/reports/financial",
      stats: {
        primary: `${currency}12,430`,
        label: "Net Profit",
        change: "+8.2%",
        trend: "up",
      },
    },
    {
      title: "Customer Report",
      description: "Customer activity, purchases, and credit analysis",
      icon: Users,
      href: "/dashboard/reports/customers",
      stats: {
        primary: "342",
        label: "Active Customers",
        change: "+15 new",
        trend: "up",
      },
    },
  ]

  const quickStats = [
    {
      label: "Today's Sales",
      value: `${currency}2,450`,
      change: "+5.2%",
      trend: "up",
    },
    {
      label: "This Week",
      value: `${currency}12,830`,
      change: "+8.1%",
      trend: "up",
    },
    {
      label: "This Month",
      value: `${currency}45,231`,
      change: "+12.5%",
      trend: "up",
    },
    {
      label: "Pending Payments",
      value: `${currency}3,420`,
      change: "12 invoices",
      trend: "warning",
    },
  ]

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Reports & Analytics</h1>
          <p className="text-muted-foreground">Comprehensive business insights and reports</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-40">
              <Calendar className="mr-2 h-4 w-4" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="this_week">This Week</SelectItem>
              <SelectItem value="this_month">This Month</SelectItem>
              <SelectItem value="last_month">Last Month</SelectItem>
              <SelectItem value="this_quarter">This Quarter</SelectItem>
              <SelectItem value="this_year">This Year</SelectItem>
              <SelectItem value="custom">Custom Range</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Export All
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {quickStats.map((stat, index) => (
          <Card key={index}>
            <CardHeader className="pb-2">
              <CardDescription>{stat.label}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold">{stat.value}</span>
                <span
                  className={`flex items-center text-sm ${
                    stat.trend === "up"
                      ? "text-green-600"
                      : stat.trend === "down"
                      ? "text-destructive"
                      : "text-amber-600"
                  }`}
                >
                  {stat.trend === "up" && <TrendingUp className="mr-1 h-4 w-4" />}
                  {stat.trend === "down" && <TrendingDown className="mr-1 h-4 w-4" />}
                  {stat.change}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Report Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        {reportCards.map((report) => {
          const Icon = report.icon
          return (
            <Card key={report.title} className="transition-shadow hover:shadow-md">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{report.title}</CardTitle>
                      <CardDescription>{report.description}</CardDescription>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-3xl font-bold">{report.stats.primary}</p>
                    <p className="text-sm text-muted-foreground">{report.stats.label}</p>
                    <p
                      className={`mt-1 text-sm ${
                        report.stats.trend === "up"
                          ? "text-green-600"
                          : report.stats.trend === "down"
                          ? "text-destructive"
                          : "text-amber-600"
                      }`}
                    >
                      {report.stats.trend === "up" && <TrendingUp className="mr-1 inline h-4 w-4" />}
                      {report.stats.trend === "down" && <TrendingDown className="mr-1 inline h-4 w-4" />}
                      {report.stats.change}
                    </p>
                  </div>
                  <Button variant="outline" asChild>
                    <Link href={report.href}>
                      View Report
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Additional Reports */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Reports</CardTitle>
          <CardDescription>Access more detailed reports</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "Daily Sales Summary", icon: BarChart3 },
              { title: "Product Performance", icon: Package },
              { title: "Staff Performance", icon: Users },
              { title: "Tax Report", icon: DollarSign },
              { title: "Credit Report", icon: TrendingUp },
              { title: "Stock Movement", icon: Package },
            ].map((report) => {
              const Icon = report.icon
              return (
                <Button
                  key={report.title}
                  variant="outline"
                  className="h-auto justify-start p-4"
                >
                  <Icon className="mr-3 h-5 w-5" />
                  {report.title}
                </Button>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
