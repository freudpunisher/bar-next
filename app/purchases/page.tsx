"use client"

import React, { useState, useMemo } from "react"
import { usePurchases } from "@/hooks/use-purchases"
import { useSuppliers } from "@/hooks/use-suppliers"
import { useProducts } from "@/hooks/use-products"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn, formatCurrency } from "@/lib/utils"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { toast } from "sonner"
import { Search, Plus, ShoppingCart, CheckCircle2, Clock, Trash2, ChevronDown, ChevronRight } from "lucide-react"

export default function PurchasesPage() {
  const [currentPage, setCurrentPage] = useState(1)
  const [activeTab, setActiveTab] = useState("all")
  const { purchases, meta, isLoading, createPurchase } = usePurchases(currentPage, 20)
  const { suppliers } = useSuppliers()
  const { products } = useProducts(1, 100) // Fetch all products for selection

  const [showAddPurchase, setShowAddPurchase] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [formPurchaseType, setFormPurchaseType] = useState<"drinks" | "food">("drinks")
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())

  const toggleRow = (id: string) => {
    const next = new Set(expandedRows)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setExpandedRows(next)
  }

  // New Purchase Form State
  const [selectedSupplierId, setSelectedSupplierId] = useState("")
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split("T")[0])
  const [formItems, setFormItems] = useState([{ productId: "", quantity: 1, unitPrice: 0 }])

  // Categories that define "Drinks" vs "Food"
  const drinkCategories = ['drinks', 'lemonade', 'liqueur', 'whiskey', 'beer', 'wine', 'cocktails', 'coffee', 'tea']
  const foodCategories = ['food', 'desserts']

  // Filter available products for the form based on type
  const availableFormProducts = useMemo(() => {
    if (formPurchaseType === "drinks") {
      return products.filter(p =>
        drinkCategories.includes(p.category) && p.productType === 'countable'
      );
    } else {
      return products.filter(p => p.productType === 'ingredient');
    }
  }, [products, formPurchaseType])

  // Filter purchases based on active tab and search query
  const filteredPurchases = useMemo(() => {
    let result = purchases

    // Tab Filtering
    if (activeTab === "drinks") {
      result = result.filter(p =>
        p.items?.some(item => drinkCategories.includes(item.product?.category || ''))
      )
    } else if (activeTab === "food") {
      result = result.filter(p =>
        p.items?.some(item => foodCategories.includes(item.product?.category || ''))
      )
    }

    // Search Filtering
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(p =>
        p.purchaseNumber.toLowerCase().includes(query) ||
        p.supplier?.name.toLowerCase().includes(query) ||
        p.items?.some(item => item.product?.name.toLowerCase().includes(query))
      )
    }

    return result
  }, [purchases, activeTab, searchQuery])

  // Stats
  const stats = useMemo(() => {
    const totalAmount = purchases.reduce((sum, p) => sum + Number(p.totalAmount), 0)
    const completed = purchases.filter(p => p.status === 'completed').length
    const pending = purchases.filter(p => p.status === 'pending').length

    return {
      totalAmount,
      totalCount: meta?.total || purchases.length,
      completed,
      pending
    }
  }, [purchases, meta])

  const addFormItem = () => {
    setFormItems([...formItems, { productId: "", quantity: 1, unitPrice: 0 }])
  }

  const removeFormItem = (index: number) => {
    if (formItems.length > 1) {
      setFormItems(formItems.filter((_, i) => i !== index))
    }
  }

  const updateFormItem = (index: number, field: string, value: any) => {
    const updated = [...formItems]
    updated[index] = { ...updated[index], [field]: value }

    // Auto-update price if product is selected
    if (field === 'productId') {
      const product = products.find(p => p.id === value)
      if (product) {
        // If it's a purchase, we don't necessarily have a "cost price" in schema yet, 
        // but we could use the selling price as a reference or leave at 0.
        // For now, let's just keep it at 0 to let user input.
      }
    }

    setFormItems(updated)
  }

  const purchaseTotal = formItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0)

  const handleSubmitPurchase = async () => {
    if (!selectedSupplierId || formItems.some(item => !item.productId)) {
      toast.error("Please fill in all required fields")
      return
    }

    setIsSubmitting(true)
    try {
      const payload = {
        purchaseNumber: `PUR-${Date.now()}`,
        supplierId: selectedSupplierId,
        totalAmount: purchaseTotal.toString(),
        status: 'completed' as const, // For professional flow, let's assume direct completion for now
        notes: "Manual purchase order",
        items: formItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity.toString(),
          unitPrice: item.unitPrice.toString(),
          totalPrice: (item.quantity * item.unitPrice).toString()
        }))
      }

      await createPurchase(payload as any)
      toast.success("Purchase order created successfully!")
      setShowAddPurchase(false)
      // Reset form
      setFormItems([{ productId: "", quantity: 1, unitPrice: 0 }])
      setSelectedSupplierId("")
    } catch (error) {
      toast.error("Failed to create purchase order")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <DashboardLayout
      title="Procurement Hub"
      subtitle="Strategize and manage your restaurant inventory supply chain."
    >
      <div className="space-y-8">
        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="bg-card/50 backdrop-blur border-muted-foreground/10 shadow-none">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-tight text-muted-foreground">Investment</p>
                  <span className="text-2xl font-bold text-foreground">{formatCurrency(stats.totalAmount)}</span>
                </div>
                <span className="text-xl">💰</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur border-muted-foreground/10 shadow-none">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-tight text-muted-foreground">Orders</p>
                  <p className="text-2xl font-bold text-foreground">{stats.totalCount}</p>
                </div>
                <span className="text-xl">🛒</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur border-muted-foreground/10 shadow-none">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-tight text-muted-foreground">Settled</p>
                  <p className="text-2xl font-bold text-success-foreground">{stats.completed}</p>
                </div>
                <span className="text-xl">✅</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur border-muted-foreground/10 shadow-none">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-tight text-muted-foreground">Awaiting</p>
                  <p className="text-2xl font-bold text-warning-foreground">{stats.pending}</p>
                </div>
                <span className="text-xl">⏳</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter & Tabs Section */}
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-muted/20 p-4 rounded-xl border border-muted">
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full sm:w-auto">
                <TabsList className="bg-background/50 border-muted-foreground/10">
                  <TabsTrigger value="all" className="px-4">All Activity</TabsTrigger>
                  <TabsTrigger value="drinks" className="px-4 gap-2">
                    <span>🥤</span> Drinks
                  </TabsTrigger>
                  <TabsTrigger value="food" className="px-4 gap-2">
                    <span>🍱</span> Food
                  </TabsTrigger>
                </TabsList>
              </Tabs>
              <div className="relative w-full sm:w-64 group">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  placeholder="Order # or supplier..."
                  className="pl-10 h-10 bg-background border-muted-foreground/10 focus:border-primary transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <Button onClick={() => {
              setFormPurchaseType(activeTab === "food" ? "food" : "drinks")
              setShowAddPurchase(true)
            }} className="w-full md:w-auto h-10 px-6 gap-2 font-bold shadow-lg shadow-primary/10">
              <Plus className="w-4 h-4" />
              New Order
            </Button>
          </div>

          <Card className="bg-card border-muted-foreground/10 shadow-sm overflow-hidden min-h-[400px]">
            <CardContent className="p-0">
              {isLoading ? (
                <div className="flex flex-col items-center justify-center h-64 space-y-4">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                  <p className="text-muted-foreground text-sm font-medium">Loading ledger...</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-muted bg-muted/20">
                        <th className="p-4 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">Order Ref</th>
                        <th className="p-4 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">Partner</th>
                        <th className="p-4 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">Composition</th>
                        <th className="p-4 text-right text-xs font-bold uppercase tracking-wider text-muted-foreground">Investment</th>
                        <th className="p-4 text-center text-xs font-bold uppercase tracking-wider text-muted-foreground">Status</th>
                        <th className="p-4 text-right text-xs font-bold uppercase tracking-wider text-muted-foreground">Records</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-muted">
                      {filteredPurchases.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="p-12 text-center text-muted-foreground italic text-sm">
                            No purchase records found matching your criteria.
                          </td>
                        </tr>
                      ) : (
                        filteredPurchases.map((purchase) => (
                          <React.Fragment key={purchase.id}>
                            <tr
                              className={cn(
                                "group cursor-pointer hover:bg-primary/5 transition-all duration-200 border-b border-muted/30",
                                expandedRows.has(purchase.id) && "bg-primary/[0.03] border-primary/20"
                              )}
                              onClick={() => toggleRow(purchase.id)}
                            >
                              <td className="p-4">
                                <div className="flex items-center gap-3">
                                  <div className="flex-shrink-0">
                                    {expandedRows.has(purchase.id) ? (
                                      <ChevronDown className="w-4 h-4 text-primary animate-in fade-in zoom-in duration-300" />
                                    ) : (
                                      <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                                    )}
                                  </div>
                                  <div className="flex flex-col">
                                    <span className="font-bold text-sm text-foreground truncate max-w-[120px] group-hover:text-primary transition-colors">
                                      {purchase.purchaseNumber}
                                    </span>
                                    <span className="text-[10px] text-muted-foreground font-medium italic">
                                      {new Date(purchase.purchaseDate).toLocaleDateString()}
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td className="p-4">
                                <div className="flex items-center gap-2">
                                  <div className="h-7 w-7 rounded-full bg-muted flex items-center justify-center text-[10px] font-black group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                    {purchase.supplier?.name.charAt(0)}
                                  </div>
                                  <span className="text-sm font-semibold text-foreground/80 group-hover:text-foreground transition-colors truncate max-w-[150px]">
                                    {purchase.supplier?.name}
                                  </span>
                                </div>
                              </td>
                              <td className="p-4">
                                <div className="flex flex-wrap gap-1">
                                  {purchase.items?.slice(0, 2).map((item, idx) => (
                                    <Badge key={idx} variant="outline" className="text-[9px] font-medium border-muted/50 bg-background/50 py-0 h-4">
                                      {item.product?.name}
                                    </Badge>
                                  ))}
                                  {(purchase.items?.length || 0) > 2 && (
                                    <Badge variant="outline" className="text-[9px] font-bold text-primary bg-primary/5 border-primary/20 py-0 h-4">
                                      +{(purchase.items?.length || 0) - 2} more
                                    </Badge>
                                  )}
                                </div>
                              </td>
                              <td className="p-4 text-right">
                                <span className="text-sm font-black text-foreground">{formatCurrency(purchase.totalAmount)}</span>
                              </td>
                              <td className="p-4 text-center">
                                <Badge className={cn(
                                  "text-[9px] font-black uppercase tracking-tight h-4.5 px-1.5",
                                  purchase.status === 'completed'
                                    ? "bg-success/10 text-success-foreground border-success/20"
                                    : "bg-warning/10 text-warning-foreground border-warning/20"
                                )}>
                                  {purchase.status}
                                </Badge>
                              </td>
                              <td className="p-4 text-right">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className={cn(
                                    "h-8 text-[10px] font-black gap-1 uppercase tracking-widest transition-all",
                                    expandedRows.has(purchase.id) ? "text-primary bg-primary/10" : "text-muted-foreground hover:text-primary hover:bg-primary/5"
                                  )}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    toggleRow(purchase.id)
                                  }}
                                >
                                  {expandedRows.has(purchase.id) ? "HIDE Details" : "Details"}
                                </Button>
                              </td>
                            </tr>

                            {/* Expanded Composition Details */}
                            {expandedRows.has(purchase.id) && (
                              <tr className="bg-primary/5 dark:bg-primary/[0.02]">
                                <td colSpan={6} className="p-0 border-b border-primary/10">
                                  <div className="p-8 space-y-6 animate-in slide-in-from-top-4 duration-500 overflow-hidden">
                                    <div className="flex items-center justify-between">
                                      <div>
                                        <h4 className="text-[11px] font-black uppercase tracking-[0.2em] text-primary/60">Composition Analysis</h4>
                                        <p className="text-[10px] text-muted-foreground font-medium uppercase mt-0.5">Inventory ledger entry #{purchase.purchaseNumber}</p>
                                      </div>
                                      <Badge variant="secondary" className="bg-background border-muted text-[10px] font-bold text-muted-foreground px-3 py-1">
                                        {purchase.items?.length} items recorded
                                      </Badge>
                                    </div>

                                    <div className="bg-background/80 backdrop-blur-sm rounded-2xl border border-primary/10 overflow-hidden shadow-sm">
                                      <table className="w-full">
                                        <thead>
                                          <tr className="border-b border-muted bg-muted/30">
                                            <th className="py-2.5 px-6 text-left text-[9px] font-black uppercase tracking-wider text-muted-foreground">Product Asset</th>
                                            <th className="py-2.5 px-6 text-center text-[9px] font-black uppercase tracking-wider text-muted-foreground">Quantity</th>
                                            <th className="py-2.5 px-6 text-right text-[9px] font-black uppercase tracking-wider text-muted-foreground">Unit Cost</th>
                                            <th className="py-2.5 px-6 text-right text-[9px] font-black uppercase tracking-wider text-muted-foreground">Row Total</th>
                                          </tr>
                                        </thead>
                                        <tbody className="divide-y divide-muted/50">
                                          {purchase.items?.map((item, i) => (
                                            <tr key={i} className="group/item hover:bg-primary/[0.01]">
                                              <td className="py-3 px-6">
                                                <div className="flex flex-col">
                                                  <span className="text-xs font-bold text-foreground group-hover/item:text-primary transition-colors">{item.product?.name}</span>
                                                  <span className="text-[9px] text-muted-foreground font-medium uppercase mt-0.5">{item.product?.category}</span>
                                                </div>
                                              </td>
                                              <td className="py-3 px-6 text-center">
                                                <span className="text-[11px] font-bold py-1 px-3 bg-muted rounded-full">
                                                  {item.quantity} units
                                                </span>
                                              </td>
                                              <td className="py-3 px-6 text-right font-medium text-xs text-muted-foreground italic">
                                                {formatCurrency(item.unitPrice)}
                                              </td>
                                              <td className="py-3 px-6 text-right">
                                                <span className="text-xs font-black text-foreground">
                                                  {formatCurrency(item.totalPrice)}
                                                </span>
                                              </td>
                                            </tr>
                                          ))}
                                        </tbody>
                                        <tfoot>
                                          <tr className="border-t-2 border-primary/20 bg-primary/5">
                                            <td colSpan={3} className="py-4 px-6 text-right">
                                              <span className="text-[11px] font-black text-muted-foreground uppercase tracking-widest mr-4">Purchase Valuation:</span>
                                            </td>
                                            <td className="py-4 px-6 text-right">
                                              <span className="text-sm font-black text-primary">
                                                {formatCurrency(purchase.totalAmount)}
                                              </span>
                                            </td>
                                          </tr>
                                        </tfoot>
                                      </table>
                                    </div>

                                    <div className="flex gap-4 p-4 bg-muted/20 rounded-xl border border-dotted border-muted">
                                      <div className="flex-1 space-y-1">
                                        <p className="text-[9px] font-black text-muted-foreground uppercase">Inventory Impact</p>
                                        <p className="text-[10px] text-success-foreground font-bold">✓ This purchase successfully incremented stock for {purchase.items?.filter(i => i.product?.productType === 'countable').length} countable products.</p>
                                      </div>
                                      <div className="flex-1 space-y-1">
                                        <p className="text-[9px] font-black text-muted-foreground uppercase">Financial Status</p>
                                        <p className="text-[10px] text-muted-foreground font-bold">Commissioned on {new Date(purchase.createdAt).toLocaleString()}</p>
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
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add Purchase Dialog */}
      <Dialog open={showAddPurchase} onOpenChange={setShowAddPurchase}>
        <DialogContent className="sm:max-w-[700px] p-0 overflow-hidden border-none shadow-2xl">
          <div className="bg-primary/5 px-6 py-4 border-b border-primary/10">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold tracking-tight">Generate Purchase Order</DialogTitle>
              <DialogDescription className="text-muted-foreground font-medium">Record new inventory arrival and update stock levels.</DialogDescription>
            </DialogHeader>
          </div>

          <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
            {/* Purchase Type Selector */}
            <div className="bg-muted/30 p-4 rounded-xl border border-muted flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm font-bold">Purchase Category</Label>
                <p className="text-[10px] text-muted-foreground uppercase font-black">Refining product selection</p>
              </div>
              <div className="flex bg-background border border-muted p-1 rounded-lg">
                <button
                  onClick={() => {
                    setFormPurchaseType("drinks")
                    setFormItems([{ productId: "", quantity: 1, unitPrice: 0 }])
                  }}
                  className={cn(
                    "px-4 py-1.5 rounded-md text-xs font-bold transition-all",
                    formPurchaseType === "drinks" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  DRINKS
                </button>
                <button
                  onClick={() => {
                    setFormPurchaseType("food")
                    setFormItems([{ productId: "", quantity: 1, unitPrice: 0 }])
                  }}
                  className={cn(
                    "px-4 py-1.5 rounded-md text-xs font-bold transition-all",
                    formPurchaseType === "food" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  INGREDIENTS
                </button>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Select Supplier</Label>
                <Select value={selectedSupplierId} onValueChange={setSelectedSupplierId}>
                  <SelectTrigger className="h-11 bg-background border-muted-foreground/20">
                    <SelectValue placeholder="Choose a partner..." />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers.map((s) => (
                      <SelectItem key={s.id} value={s.id}>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold">{s.name}</span>
                          <span className="text-[10px] text-muted-foreground italic">({s.contactPerson})</span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Official Date</Label>
                <Input
                  type="date"
                  value={purchaseDate}
                  onChange={(e) => setPurchaseDate(e.target.value)}
                  className="h-11 bg-background border-muted-foreground/20 font-medium"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Inventory Items</Label>
                <Button onClick={addFormItem} variant="outline" size="sm" className="h-8 text-[11px] font-bold border-primary/20 text-primary bg-primary/5 hover:bg-primary/10">
                  <Plus className="w-3 h-3 mr-1" /> ADD ROW
                </Button>
              </div>

              <div className="space-y-3">
                {formItems.map((item, index) => (
                  <div key={index} className="flex flex-col sm:flex-row gap-3 p-4 rounded-xl border border-muted bg-muted/10 animate-in fade-in slide-in-from-top-2">
                    <div className="flex-[2] space-y-1">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Asset</Label>
                      <Select
                        value={item.productId}
                        onValueChange={(val) => updateFormItem(index, "productId", val)}
                      >
                        <SelectTrigger className="h-10 bg-background border-muted-foreground/10 text-sm font-medium">
                          <SelectValue placeholder="Select asset..." />
                        </SelectTrigger>
                        <SelectContent>
                          {availableFormProducts.map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                              <div className="flex items-center gap-2">
                                <span className="text-xs">{p.name}</span>
                                <Badge variant="outline" className="text-[8px] font-bold border-muted/50 py-0 uppercase">{p.productType}</Badge>
                              </div>
                            </SelectItem>
                          ))}
                          {availableFormProducts.length === 0 && (
                            <div className="p-2 text-center text-[10px] text-muted-foreground italic">
                              No {formPurchaseType === 'drinks' ? 'countable drinks' : 'kitchen ingredients'} found.
                            </div>
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex-1 space-y-1">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Quantity</Label>
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateFormItem(index, "quantity", Number(e.target.value))}
                        className="h-10 bg-background border-muted-foreground/10 text-sm font-bold"
                      />
                    </div>
                    <div className="flex-1 space-y-1">
                      <Label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Unit Cost</Label>
                      <div className="relative">
                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] font-bold text-muted-foreground">FBU</span>
                        <Input
                          type="number"
                          step="0.01"
                          value={item.unitPrice}
                          onChange={(e) => updateFormItem(index, "unitPrice", Number(e.target.value))}
                          className="h-10 pl-9 bg-background border-muted-foreground/10 text-sm font-bold"
                        />
                      </div>
                    </div>
                    <div className="flex items-end mb-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFormItem(index)}
                        disabled={formItems.length === 1}
                        className="h-10 w-10 text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="p-6 bg-muted/30 border-t border-muted flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex flex-col">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Total Investment</span>
              <span className="text-2xl font-black text-primary">{formatCurrency(purchaseTotal)}</span>
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
              <Button variant="ghost" onClick={() => setShowAddPurchase(false)} className="h-11 px-6 font-bold">
                Abandon
              </Button>
              <Button
                onClick={handleSubmitPurchase}
                disabled={isSubmitting}
                className="h-11 px-8 font-bold shadow-lg shadow-primary/20"
              >
                {isSubmitting ? "Finalizing..." : "Create Order"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  )
}
