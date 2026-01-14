"use client"

import React, { useState, useMemo } from "react"
import { AppHeader } from "@/components/app-header"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Calendar, Download, Search, ChevronDown, ChevronRight, TrendingUp, DollarSign, ShoppingBag, CheckCircle } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn, formatCurrency } from "@/lib/utils"
import { useSales } from "@/hooks/use-sales"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { useToast } from "@/components/ui/use-toast"
import api from "@/lib/axios"

export default function SalesPage() {
  const [currentPage, setCurrentPage] = useState(1)
  const [searchQuery, setSearchQuery] = useState("")
  const [paymentFilter, setPaymentFilter] = useState("all")
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())
  const { toast } = useToast()

  const { sales, isLoading, meta, mutate } = useSales(currentPage, 10)

  const toggleRow = (id: string) => {
    const next = new Set(expandedRows)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setExpandedRows(next)
  }

  const filteredSales = useMemo(() => {
    return sales.filter((sale) => {
      const matchesSearch = sale.saleNumber.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesPayment = paymentFilter === "all" || sale.paymentMethod === paymentFilter
      return matchesSearch && matchesPayment
    })
  }, [sales, searchQuery, paymentFilter])

  // Stats calculation
  const stats = useMemo(() => {
    const totalRevenue = filteredSales.reduce((sum, sale) => sum + Number(sale.totalAmount), 0)
    const totalOrders = filteredSales.length
    const avgOrder = totalOrders > 0 ? totalRevenue / totalOrders : 0
    return { totalRevenue, totalOrders, avgOrder }
  }, [filteredSales])

  return (
    <DashboardLayout title="Sales Ledger" subtitle="Professional revenue tracking and order analysis">
      <main className="space-y-6 p-6 pb-20">
        {/* Filters */}
        <Card className="bg-card border-muted-foreground/10 shadow-sm">
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Scan Order # or search ledger..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-background pl-10 h-10 border-muted-foreground/10 focus:border-primary transition-all rounded-xl font-medium"
                />
              </div>

              <Select value={paymentFilter} onValueChange={setPaymentFilter}>
                <SelectTrigger className="w-[180px] h-10 bg-background rounded-xl border-muted-foreground/10 font-bold text-[11px] uppercase tracking-widest">
                  <SelectValue placeholder="METHOD" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-muted-foreground/20">
                  <SelectItem value="all" className="text-[10px] font-black uppercase">All Methods</SelectItem>
                  <SelectItem value="cash" className="text-[10px] font-black uppercase">Cash</SelectItem>
                  <SelectItem value="card" className="text-[10px] font-black uppercase">Card</SelectItem>
                  <SelectItem value="mobile_money" className="text-[10px] font-black uppercase">Mobile Money</SelectItem>
                  <SelectItem value="credit" className="text-[10px] font-black uppercase">Credit</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" className="h-10 px-4 gap-2 bg-transparent border-muted-foreground/10 rounded-xl font-bold text-[11px] uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">
                <Calendar className="h-4 w-4" />
                Select Period
              </Button>

              <Button variant="outline" className="h-10 px-4 gap-2 bg-transparent border-muted-foreground/10 rounded-xl font-bold text-[11px] uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Sales Stats Overview */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="bg-card border-muted-foreground/10 overflow-hidden group hover:border-primary/20 transition-all active:scale-[0.98] shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Total Revenue</p>
                <div className="h-8 w-8 rounded-lg bg-success/10 flex items-center justify-center text-success group-hover:bg-success group-hover:text-white transition-all shadow-lg shadow-success/10">
                  <DollarSign className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-black text-foreground tracking-tighter">
                {formatCurrency(stats.totalRevenue)}
              </p>
              <div className="mt-4 h-1.5 w-full bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-success w-[70%]" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-muted-foreground/10 overflow-hidden group hover:border-primary/20 transition-all active:scale-[0.98] shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Total Orders</p>
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-lg shadow-primary/10">
                  <ShoppingBag className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-black text-foreground tracking-tighter">{stats.totalOrders}</p>
              <div className="mt-4 h-1.5 w-full bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary w-[45%]" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-muted-foreground/10 overflow-hidden group hover:border-primary/20 transition-all active:scale-[0.98] shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Average Basket</p>
                <div className="h-8 w-8 rounded-lg bg-warning/10 flex items-center justify-center text-warning group-hover:bg-warning group-hover:text-white transition-all shadow-lg shadow-warning/10">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-black text-foreground tracking-tighter">
                {formatCurrency(stats.avgOrder)}
              </p>
              <div className="mt-4 h-1.5 w-full bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-warning w-[60%]" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sales Ledger Table */}
        <Card className="bg-card border-muted-foreground/10 shadow-sm overflow-hidden min-h-[500px]">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-muted bg-muted/20">
                    <th className="p-4 text-left text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Sale Point</th>
                    <th className="p-4 text-left text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Timeline</th>
                    <th className="p-4 text-left text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Cashier</th>
                    <th className="p-4 text-left text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Volume</th>
                    <th className="p-4 text-left text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Revenue</th>
                    <th className="p-4 text-left text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Method</th>
                    <th className="p-4 text-left text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Status</th>
                    <th className="p-4 text-right text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground whitespace-nowrap">Order File</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-muted/30">
                  {isLoading ? (
                    <tr>
                      <td colSpan={8} className="p-12 text-center text-muted-foreground italic text-sm">
                        <div className="flex flex-col items-center gap-4 py-12">
                          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent shadow-lg" />
                          <span className="font-black text-[10px] uppercase tracking-widest text-primary animate-pulse">Synchronizing Ledger...</span>
                        </div>
                      </td>
                    </tr>
                  ) : filteredSales.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-12 text-center text-muted-foreground italic text-sm">
                        <div className="flex flex-col items-center gap-2 py-12">
                          <Search className="w-8 h-8 opacity-20" />
                          <p className="font-bold">No sales records found.</p>
                          <p className="text-xs font-medium">Try adjusting your filters or search terms.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredSales.map((sale) => (
                      <React.Fragment key={sale.id}>
                        <tr
                          className={cn(
                            "group cursor-pointer hover:bg-primary/[0.03] transition-all duration-200",
                            expandedRows.has(sale.id) && "bg-primary/[0.04] border-x-4 border-primary/40 shadow-inner"
                          )}
                          onClick={() => toggleRow(sale.id)}
                        >
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="flex-shrink-0">
                                {expandedRows.has(sale.id) ? (
                                  <ChevronDown className="w-4 h-4 text-primary animate-in fade-in zoom-in duration-300" />
                                ) : (
                                  <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                                )}
                              </div>
                              <span className="font-black text-sm text-foreground tracking-tighter group-hover:text-primary transition-colors font-mono">
                                {sale.saleNumber}
                              </span>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="text-sm">
                              <p className="font-bold text-foreground">{new Date(sale.saleDate).toLocaleDateString()}</p>
                              <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-tighter opacity-70">{new Date(sale.saleDate).toLocaleTimeString()}</p>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-black text-primary border border-primary/20 shadow-sm">
                                S
                              </div>
                              <span className="text-[11px] font-bold text-foreground/80 lowercase tracking-tight">system</span>
                            </div>
                          </td>
                          <td className="p-4 font-bold text-xs">
                            {sale.items?.length || 0} Products
                          </td>
                          <td className="p-4">
                            <div className="text-sm">
                              <p className="font-black text-foreground">{formatCurrency(sale.totalAmount)}</p>
                              <p className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest leading-none">Net Sale</p>
                            </div>
                          </td>
                          <td className="p-4">
                            <Badge
                              variant="outline"
                              className={cn(
                                "text-[9px] font-black uppercase tracking-widest h-5 px-2 rounded-lg",
                                sale.paymentMethod === "cash"
                                  ? "bg-success/5 text-success border-success/20"
                                  : sale.paymentMethod === "card"
                                    ? "bg-primary/5 text-primary border-primary/20"
                                    : sale.paymentMethod === "credit"
                                      ? "bg-blue-500/5 text-blue-500 border-blue-500/20"
                                      : "bg-warning/5 text-warning border-warning/20"
                              )}
                            >
                              {sale.paymentMethod}
                            </Badge>
                          </td>
                          <td className="p-4">
                            {sale.paymentMethod === 'credit' ? (
                              sale.isPaid ? (
                                <div className="flex items-center gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-success shadow-[0_0_8px_rgba(34,197,94,0.4)]" />
                                  <span className="text-[10px] font-black uppercase tracking-tight text-success-foreground">Payé</span>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-warning shadow-[0_0_8px_rgba(234,179,8,0.4)]" />
                                  <span className="text-[10px] font-black uppercase tracking-tight text-warning-foreground">Impayé</span>
                                </div>
                              )
                            ) : (
                              <div className="flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-success shadow-[0_0_8px_rgba(34,197,94,0.4)]" />
                                <span className="text-[10px] font-black uppercase tracking-tight text-success-foreground">Completed</span>
                              </div>
                            )}
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {sale.paymentMethod === 'credit' && !sale.isPaid && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="h-8 text-[10px] font-black gap-1 uppercase tracking-widest transition-all rounded-lg border-success/20 text-success hover:bg-success/10"
                                  onClick={async (e) => {
                                    e.stopPropagation()
                                    try {
                                      await api.patch(`/sales/${sale.id}`, { isPaid: true })
                                      mutate()
                                      toast({
                                        title: "Paiement enregistré",
                                        description: `La vente ${sale.saleNumber} a été marquée comme payée.`,
                                      })
                                    } catch (error) {
                                      toast({
                                        title: "Erreur",
                                        description: "Impossible de marquer comme payé.",
                                        variant: "destructive",
                                      })
                                    }
                                  }}
                                >
                                  <CheckCircle className="w-3 h-3" />
                                  Marquer Payé
                                </Button>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                className={cn(
                                  "h-8 text-[10px] font-black gap-1 uppercase tracking-widest transition-all rounded-lg",
                                  expandedRows.has(sale.id) ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-primary hover:bg-primary/5 border border-transparent hover:border-primary/10"
                                )}
                                onClick={(e) => {
                                  e.stopPropagation()
                                  toggleRow(sale.id)
                                }}
                              >
                                {expandedRows.has(sale.id) ? "CLOSE" : "VIEW FILE"}
                              </Button>
                            </div>
                          </td>
                        </tr>

                        {/* Professional Expanded Composition */}
                        {expandedRows.has(sale.id) && (
                          <tr className="bg-primary/[0.02] dark:bg-primary/[0.01]">
                            <td colSpan={8} className="p-0 border-b border-primary/10 shadow-inner">
                              <div className="p-10 space-y-8 animate-in slide-in-from-top-4 duration-500 overflow-hidden">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-5">
                                    <div className="h-14 w-14 rounded-[2rem] bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center text-white shadow-xl shadow-primary/20">
                                      <TrendingUp className="w-7 h-7" />
                                    </div>
                                    <div>
                                      <h4 className="text-[12px] font-black uppercase tracking-[0.3em] text-primary">Composition Ledger</h4>
                                      <p className="text-[10px] text-muted-foreground font-black uppercase mt-1 tracking-widest border-l-2 border-primary/20 pl-3">Order Entry #{sale.saleNumber}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <div className="text-right mr-4">
                                      <p className="text-[9px] font-black text-muted-foreground uppercase opacity-60">Verification Status</p>
                                      <p className="text-[10px] font-black text-success uppercase tracking-widest group-hover:animate-pulse">Verified System Asset ✓</p>
                                    </div>
                                    <Badge variant="secondary" className="bg-background border-muted text-[10px] font-black text-muted-foreground px-4 py-2 uppercase tracking-widest shadow-sm">
                                      {sale.items?.length} sku line items
                                    </Badge>
                                  </div>
                                </div>

                                <div className="bg-background/40 backdrop-blur-xl rounded-[2.5rem] border border-primary/5 shadow-2xl shadow-primary/5 overflow-hidden">
                                  <table className="w-full border-collapse">
                                    <thead>
                                      <tr className="border-b border-muted/20 bg-muted/10">
                                        <th className="py-4 px-10 text-left text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground opacity-70">Inventory Unit</th>
                                        <th className="py-4 px-10 text-center text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground opacity-70">Quantity</th>
                                        <th className="py-4 px-10 text-right text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground opacity-70">Unit Value</th>
                                        <th className="py-4 px-10 text-right text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground opacity-70">Net Income</th>
                                      </tr>
                                    </thead>
                                    <tbody className="divide-y divide-muted/10">
                                      {sale.items?.map((item, i) => (
                                        <tr key={i} className="group/item hover:bg-primary/[0.02] transition-colors">
                                          <td className="py-5 px-10">
                                            <div className="flex items-center gap-4">
                                              <div className="w-1.5 h-1.5 rounded-full bg-primary/20 group-hover/item:bg-primary transition-colors" />
                                              <div className="flex flex-col">
                                                <span className="text-sm font-black text-foreground group-hover/item:text-primary transition-colors tracking-tight">{item.product?.name}</span>
                                                <span className="text-[9px] text-muted-foreground font-black uppercase tracking-widest mt-0.5 opacity-60">{item.product?.category}</span>
                                              </div>
                                            </div>
                                          </td>
                                          <td className="py-5 px-10 text-center">
                                            <Badge variant="outline" className="text-[10px] font-black border-muted/50 h-6 lowercase px-4 rounded-full bg-muted/5">
                                              {item.quantity} units
                                            </Badge>
                                          </td>
                                          <td className="py-5 px-10 text-right font-bold text-xs text-muted-foreground tabular-nums">
                                            {formatCurrency(item.unitPrice)}
                                          </td>
                                          <td className="py-5 px-10 text-right">
                                            <span className="text-sm font-black text-foreground tabular-nums">
                                              {formatCurrency(item.totalPrice)}
                                            </span>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                    <tfoot>
                                      <tr className="border-t-4 border-primary/20 bg-muted/5">
                                        <td colSpan={3} className="py-8 px-10 text-right">
                                          <span className="text-[11px] font-black text-muted-foreground uppercase tracking-[0.3em] mr-6 opacity-60">Revenue Recognition:</span>
                                        </td>
                                        <td className="py-8 px-10 text-right">
                                          <span className="text-2xl font-black text-primary tracking-tighter shadow-primary/20 bg-primary/5 px-6 py-3 rounded-2xl border border-primary/10">
                                            {formatCurrency(sale.totalAmount)}
                                          </span>
                                        </td>
                                      </tr>
                                    </tfoot>
                                  </table>
                                </div>

                                <div className="flex items-center justify-between p-6 bg-gradient-to-r from-muted/20 to-transparent rounded-[2rem] border border-dotted border-muted/40 shadow-sm">
                                  <div className="flex items-center gap-5">
                                    <div className="h-12 w-12 rounded-2xl bg-success/10 flex items-center justify-center text-success border border-success/20">
                                      <ShoppingBag className="w-6 h-6" />
                                    </div>
                                    <div className="space-y-1">
                                      <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.1em]">Ledger Synchronization</p>
                                      <p className="text-[11px] text-success font-bold tracking-tight border-b border-success/20 pb-0.5">✓ Inventory movement recorded & tax liabilities updated for POS Terminal S.</p>
                                    </div>
                                  </div>
                                  <div className="flex gap-3">
                                    <Button variant="outline" className="h-11 px-6 text-[10px] font-black uppercase tracking-widest border border-muted/30 hover:bg-background rounded-2xl shadow-sm transition-all active:scale-95">
                                      <Download className="w-4 h-4 mr-2 opacity-60" />
                                      Digital Receipt
                                    </Button>
                                    <Button className="h-11 px-6 text-[10px] font-black uppercase tracking-widest bg-primary text-primary-foreground hover:opacity-90 rounded-2xl shadow-xl shadow-primary/20 transition-all active:scale-95">
                                      Audit Log
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>
    </DashboardLayout>
  )
}
