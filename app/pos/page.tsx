"use client"

import React, { useState, useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Search, Plus, Minus, Trash2, CreditCard, Smartphone, Banknote, X, ShoppingCart, Loader2, Wine, Users, UserCircle } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn, formatCurrency } from "@/lib/utils"
import { useProducts } from "@/hooks/use-products"
import { useClients } from "@/hooks/use-clients"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { useToast } from "@/components/ui/use-toast"
import api from "@/lib/axios"
import { useReactToPrint } from 'react-to-print'
import { Receipt } from "@/components/pos/receipt"
import { Printer } from "lucide-react"

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  sellType: 'bottle' | 'portion'
  portionName?: string
}

export default function POSPage() {
  const { products, isLoading: isLoadingProducts } = useProducts(1, 100)
  const { clients } = useClients()
  const [cart, setCart] = useState<CartItem[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState("all")
  const [showPayment, setShowPayment] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<any>(null)
  const [showUnitSelection, setShowUnitSelection] = useState(false)
  const [selectedClientId, setSelectedClientId] = useState<string>("walk-in")

  const [printData, setPrintData] = useState<any>(null)
  const receiptRef = React.useRef<HTMLDivElement>(null)
  const { toast } = useToast()

  const handlePrint = useReactToPrint({
    contentRef: receiptRef as any,
    onAfterPrint: () => setPrintData(null),
  })

  // Trigger print when printData is set
  React.useEffect(() => {
    if (printData && receiptRef.current) {
      handlePrint()
    }
  }, [printData, handlePrint])

  const saleableProducts = useMemo(() => {
    return products.filter(p => p.productType !== 'ingredient' && p.isActive)
  }, [products])

  const categories = useMemo(() => {
    const cats = new Set(saleableProducts.map(p => p.category))
    return ["all", ...Array.from(cats)]
  }, [saleableProducts])

  const filteredProducts = useMemo(() => {
    return saleableProducts.filter((product) => {
      const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesCategory = activeCategory === "all" || product.category === activeCategory
      return matchesSearch && matchesCategory
    })
  }, [saleableProducts, searchQuery, activeCategory])

  const handleProductClick = (product: any) => {
    if (product.allowPortionSelling) {
      setSelectedProduct(product)
      setShowUnitSelection(true)
    } else {
      addToCart(product, 'bottle')
    }
  }

  const addToCart = (product: any, sellType: 'bottle' | 'portion') => {
    const stock = Number(product.currentStock) || 0
    const price = sellType === 'portion' ? Number(product.portionPrice) : Number(product.sellingPrice)
    const name = sellType === 'portion' ? `${product.name} (${product.portionName})` : product.name

    // For countable products, check if we have enough stock
    // For portions, 1 unit = 1/portionsPerUnit of a bottle
    const quantityInBottle = sellType === 'portion' ? (1 / (Number(product.portionsPerUnit) || 1)) : 1

    if (product.productType === 'countable' && stock < quantityInBottle) {
      toast({
        title: "Stock Depleted",
        description: `${product.name} is currently out of stock.`,
        variant: "destructive",
      })
      return
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.id === product.id && item.sellType === sellType)
      if (existing) {
        // Validation for stock when updating
        if (product.productType === 'countable') {
          const totalStockNeeded = (existing.quantity + 1) * quantityInBottle
          if (totalStockNeeded > stock) {
            toast({
              title: "Stock Limit Reached",
              description: `Maximum available stock reached for ${product.name}.`,
              variant: "destructive",
            })
            return prev
          }
        }
        return prev.map((item) => (item.id === product.id && item.sellType === sellType ? { ...item, quantity: item.quantity + 1 } : item))
      }
      return [...prev, {
        id: product.id,
        name,
        price,
        quantity: 1,
        sellType,
        portionName: sellType === 'portion' ? product.portionName : undefined
      }]
    })

    setShowUnitSelection(false)
    setSelectedProduct(null)
  }

  const updateQuantity = (id: string, sellType: 'bottle' | 'portion', change: number) => {
    const product = products.find(p => p.id === id)
    const stock = product ? (Number(product.currentStock) || 0) : Infinity
    const quantityInBottle = sellType === 'portion' ? (1 / (Number(product?.portionsPerUnit) || 1)) : 1

    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === id && item.sellType === sellType) {
            const nextQty = item.quantity + change
            if (product?.productType === 'countable' && (nextQty * quantityInBottle) > stock) {
              toast({
                title: "Stock Limit Hit",
                description: `Maximum available stock: ${Math.floor(stock / quantityInBottle)} ${sellType === 'portion' ? (product.portionName || 'units') : 'bottles'}.`,
                variant: "destructive",
              })
              return item
            }
            return { ...item, quantity: Math.max(0, nextQty) }
          }
          return item
        })
        .filter((item) => item.quantity > 0),
    )
  }

  const removeFromCart = (id: string, sellType: 'bottle' | 'portion') => {
    setCart((prev) => prev.filter((item) => !(item.id === id && item.sellType === sellType)))
  }

  const clearCart = () => {
    setCart([])
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const tax = subtotal * 0
  const total = subtotal + tax

  const handlePayment = async (method: string) => {
    if (cart.length === 0) return

    setIsProcessing(true)
    try {
      const saleData = {
        subtotal: subtotal.toString(),
        totalAmount: total.toString(),
        paymentMethod: method,
        clientId: selectedClientId !== "walk-in" ? selectedClientId : null,
        items: cart.map(item => ({
          productId: item.id,
          quantity: item.quantity,
          unitPrice: item.price.toString(),
          totalPrice: (item.price * item.quantity).toString(),
          sellType: item.sellType // Added sellType to payload
        }))
      }

      await api.post('/sales', saleData)

      toast({
        title: "Order Processed",
        description: `Successfully completed sale via ${method}.`,
      })

      setShowPayment(false)
      setCart([])
      setShowPayment(false)

      // Prepare receipt data and trigger print
      const receipt = {
        businessName: "GAK FOODS", // TODO: Fetch from settings
        address: "123 Main St, City",
        phone: "+1 234 567 890",
        items: cart.map(item => ({
          id: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          total: item.price * item.quantity,
          sellType: item.sellType,
          portionName: item.portionName
        })),
        subtotal: subtotal,
        tax: tax,
        total: total,
        paymentMethod: method,
        date: new Date(),
        receiptId: crypto.randomUUID(),
      }
      setPrintData(receipt)

    } catch (error) {
      console.error('Payment error:', error)
      toast({
        title: "Order Failed",
        description: "There was an error processing the payment.",
        variant: "destructive",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <DashboardLayout title="Point of Sale" subtitle="Professional order entry and inventory sync">
      <div className="flex h-[calc(100vh-140px)] gap-4 lg:gap-6 -m-6 p-6 overflow-hidden flex-col xl:flex-row">
        {/* Product Selection Area */}
        <div className="flex-1 flex flex-col gap-4 lg:gap-6 overflow-hidden min-w-0">
          <Card className="bg-card border-muted-foreground/10 shadow-sm flex-shrink-0">
            <CardContent className="p-3 lg:p-4 space-y-3 lg:space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Scan SKU or search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-background pl-10 h-10 lg:h-12 border-muted-foreground/10 focus:border-primary transition-all rounded-xl font-medium text-sm lg:text-base"
                />
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                {categories.map(cat => (
                  <Button
                    key={cat}
                    variant={activeCategory === cat ? "default" : "outline"}
                    onClick={() => setActiveCategory(cat)}
                    className={cn(
                      "h-8 lg:h-9 px-3 lg:px-4 rounded-full text-[9px] lg:text-[10px] font-black uppercase tracking-widest transition-all",
                      activeCategory === cat ? "shadow-lg shadow-primary/20" : "bg-transparent border-muted-foreground/10"
                    )}
                  >
                    {cat}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar">
            {isLoadingProducts ? (
              <div className="flex flex-col items-center justify-center h-full gap-4 text-muted-foreground">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="font-black text-[10px] uppercase tracking-widest animate-pulse">Synchronizing Inventory...</p>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground gap-2">
                <Search className="w-12 h-12 opacity-10" />
                <p className="font-bold text-sm">No products found</p>
                <p className="text-xs">Adjust your search or category filters</p>
              </div>
            ) : (
              <div className="grid gap-3 lg:gap-4 grid-cols-[repeat(auto-fill,minmax(150px,1fr))]">
                {filteredProducts.map((product) => {
                  const stock = Number(product.currentStock) || 0
                  const isLowStock = product.productType === 'countable' && stock < 10
                  const isOutOfStock = product.productType === 'countable' && stock <= 0

                  return (
                    <Card
                      key={product.id}
                      className={cn(
                        "group cursor-pointer bg-card border-muted-foreground/10 hover:border-primary/40 transition-all active:scale-[0.98] overflow-hidden shadow-sm",
                        isOutOfStock && "opacity-60 grayscale cursor-not-allowed"
                      )}
                      onClick={() => handleProductClick(product)}
                    >
                      <CardContent className="p-0">
                        <div className="p-3 lg:p-4 flex flex-col h-full justify-between gap-2 lg:gap-3">
                          <div className="space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-black text-[12px] lg:text-sm text-foreground leading-tight tracking-tight line-clamp-2">{product.name}</h3>
                              {product.productType === 'countable' && (
                                <Badge
                                  variant={isOutOfStock ? "destructive" : isLowStock ? "outline" : "secondary"}
                                  className={cn(
                                    "text-[8px] lg:text-[9px] font-black uppercase tracking-tight shrink-0 h-4 lg:h-5 px-1.5",
                                    isLowStock && !isOutOfStock && "border-yellow-500 text-yellow-500"
                                  )}
                                >
                                  {product.allowPortionSelling ? `${stock.toFixed(1)} Btl` : stock}
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <p className="text-[8px] lg:text-[9px] text-muted-foreground font-bold uppercase tracking-widest">{product.category}</p>
                              {product.allowPortionSelling && (
                                <Badge variant="outline" className="text-[7px] font-black px-1 h-3.5 border-primary/20 text-primary uppercase">Multi-Unit</Badge>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center justify-between mt-1 lg:mt-2">
                            <div className="flex flex-col">
                              <span className="text-sm lg:text-lg font-black text-primary tracking-tighter tabular-nums">
                                {formatCurrency(Number(product.sellingPrice))}
                              </span>
                              {product.allowPortionSelling && (
                                <span className="text-[8px] lg:text-[10px] text-muted-foreground font-bold leading-none">
                                  {formatCurrency(Number(product.portionPrice))} / {product.portionName}
                                </span>
                              )}
                            </div>
                            <div className="h-7 w-7 lg:h-8 lg:w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-lg shadow-primary/5">
                              <Plus className="h-3 w-3 lg:h-4 lg:w-4" />
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Cart Sidebar */}
        <div className="w-full xl:w-[400px] flex flex-col gap-4 lg:gap-6 flex-shrink-0 h-[400px] xl:h-full">
          <Card className="bg-card border-muted-foreground/10 shadow-xl overflow-hidden flex-1 flex flex-col">
            <CardContent className="p-0 flex flex-col h-full">
              {/* Cart Header */}
              <div className="p-4 lg:p-6 bg-muted/20 border-b border-muted space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 lg:gap-3">
                    <div className="h-8 w-8 lg:h-10 lg:w-10 rounded-xl lg:rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                      <ShoppingCart className="h-4 w-4 lg:h-5 lg:w-5" />
                    </div>
                    <div>
                      <h3 className="text-[12px] lg:text-sm font-black text-foreground uppercase tracking-widest leading-none">Active Order</h3>
                      <p className="text-[8px] lg:text-[10px] text-muted-foreground font-bold uppercase mt-1">{cart.length} items staged</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={clearCart} disabled={cart.length === 0} className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 w-8 lg:h-10 lg:w-10 rounded-lg lg:rounded-xl transition-all p-0">
                    <Trash2 className="h-4 w-4 lg:h-5 lg:w-5" />
                  </Button>
                </div>

                {/* Client Selection */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Users className="h-3 w-3 lg:h-4 lg:w-4 text-muted-foreground" />
                    <label className="text-[8px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground">Customer</label>
                  </div>
                  <Select value={selectedClientId} onValueChange={setSelectedClientId}>
                    <SelectTrigger className="h-9 lg:h-10 bg-background border-muted-foreground/10 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="walk-in">
                        <div className="flex items-center gap-2">
                          <UserCircle className="h-4 w-4 text-muted-foreground" />
                          <span className="font-bold">Client Passant</span>
                        </div>
                      </SelectItem>
                      {clients.map((client) => (
                        <SelectItem key={client.id} value={client.id}>
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-primary" />
                            <span className="font-bold">{client.name}</span>
                            {client.phone && <span className="text-xs text-muted-foreground">({client.phone})</span>}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Cart Items */}
              <div className="flex-1 overflow-y-auto p-3 lg:p-4 space-y-2 custom-scrollbar">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-muted-foreground gap-3 opacity-50">
                    <div className="h-12 w-12 lg:h-16 lg:w-16 rounded-full border-2 border-dashed border-muted flex items-center justify-center">
                      <Plus className="h-6 w-6 lg:h-8 lg:w-8" />
                    </div>
                    <p className="text-[10px] lg:text-xs font-black uppercase tracking-[0.2em]">Tray is Empty</p>
                  </div>
                ) : (
                  cart.map((item) => (
                    <Card key={`${item.id}-${item.sellType}`} className="bg-background/50 border-muted-foreground/10 group">
                      <CardContent className="p-2 lg:p-3">
                        <div className="space-y-2 lg:space-y-3">
                          <div className="flex items-start justify-between gap-3 lg:gap-4">
                            <div className="flex-1">
                              <p className="font-black text-[10px] lg:text-xs text-foreground tracking-tight leading-tight line-clamp-1">{item.name}</p>
                              <p className="text-[8px] lg:text-[10px] text-muted-foreground font-bold uppercase tracking-widest mt-0.5">{formatCurrency(item.price)}</p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 lg:h-8 lg:w-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/5 opacity-0 group-hover:opacity-100 transition-all p-0 shrink-0"
                              onClick={() => removeFromCart(item.id, item.sellType)}
                            >
                              <X className="h-3 w-3 lg:h-4 lg:w-4" />
                            </Button>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1 bg-muted/40 p-0.5 lg:p-1 rounded-lg lg:rounded-xl">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 lg:h-7 lg:w-7 rounded-md lg:rounded-lg hover:bg-background shadow-xs lg:shadow-sm transition-all p-0"
                                onClick={() => updateQuantity(item.id, item.sellType, -1)}
                              >
                                <Minus className="h-2.5 w-2.5 lg:h-3 lg:w-3" />
                              </Button>
                              <span className="w-6 lg:w-8 text-center text-[10px] lg:text-xs font-black text-foreground">{item.quantity}</span>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 lg:h-7 lg:w-7 rounded-md lg:rounded-lg hover:bg-background shadow-xs lg:shadow-sm transition-all p-0"
                                onClick={() => updateQuantity(item.id, item.sellType, 1)}
                              >
                                <Plus className="h-2.5 w-2.5 lg:h-3 lg:w-3" />
                              </Button>
                            </div>
                            <span className="font-black text-[11px] lg:text-sm text-foreground tabular-nums">
                              {formatCurrency(item.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>

              {/* Cart Summary */}
              <div className="p-4 lg:p-6 bg-muted/20 border-t border-muted">
                <div className="space-y-2 lg:space-y-3 mb-4 lg:mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-[8px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground">Internal Subtotal</span>
                    <span className="text-[10px] lg:text-xs font-bold text-foreground tabular-nums">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between items-center opacity-50">
                    <span className="text-[8px] lg:text-[10px] font-black uppercase tracking-widest text-muted-foreground">Sync Tax (0%)</span>
                    <span className="text-[10px] lg:text-xs font-bold text-foreground tabular-nums">{formatCurrency(tax)}</span>
                  </div>
                  <div className="pt-2 lg:pt-3 border-t border-dashed border-muted-foreground/20 flex justify-between items-end">
                    <span className="text-[10px] lg:text-[11px] font-black uppercase tracking-[0.2em] lg:tracking-[0.3em] text-primary">Total Payal</span>
                    <span className="text-lg lg:text-2xl font-black text-primary tracking-tighter tabular-nums leading-none">
                      {formatCurrency(total)}
                    </span>
                  </div>
                </div>
                <Button
                  className="w-full h-10 lg:h-14 rounded-xl lg:rounded-2xl bg-primary text-primary-foreground text-[10px] lg:text-xs font-black uppercase tracking-[0.1em] lg:tracking-[0.2em] shadow-xl shadow-primary/20 hover:opacity-95 transition-all active:scale-[0.98]"
                  disabled={cart.length === 0}
                  onClick={() => setShowPayment(true)}
                >
                  Confirm Registration
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Unit Selection Modal */}
      <Dialog open={showUnitSelection} onOpenChange={setShowUnitSelection}>
        <DialogContent className="max-w-[400px] bg-card border-muted-foreground/10 overflow-hidden p-0 rounded-[2rem]">
          <div className="p-6 space-y-6">
            <DialogHeader>
              <DialogTitle className="text-[14px] font-black uppercase tracking-[0.3em] text-center text-primary">Unit Selection</DialogTitle>
              <DialogDescription className="text-center text-[10px] font-bold uppercase text-muted-foreground tracking-widest">
                Choose how to sell {selectedProduct?.name}
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4">
              <Button
                variant="outline"
                className="h-20 justify-start gap-4 px-6 bg-transparent border-muted-foreground/10 hover:border-primary hover:bg-primary/[0.02] rounded-2xl group transition-all"
                onClick={() => addToCart(selectedProduct, 'bottle')}
              >
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-lg shadow-primary/5">
                  <Wine className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <p className="text-[11px] font-black text-foreground uppercase tracking-widest">Full Bottle</p>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-60">Standard unit sale</p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-[12px] font-black text-primary">{formatCurrency(Number(selectedProduct?.sellingPrice))}</p>
                </div>
              </Button>

              <Button
                variant="outline"
                className="h-20 justify-start gap-4 px-6 bg-transparent border-muted-foreground/10 hover:border-warning hover:bg-warning/[0.02] rounded-2xl group transition-all"
                onClick={() => addToCart(selectedProduct, 'portion')}
              >
                <div className="h-10 w-10 rounded-xl bg-warning/10 flex items-center justify-center text-warning group-hover:bg-warning group-hover:text-white transition-all shadow-lg shadow-warning/5">
                  <Plus className="h-6 w-6 rotate-45" />
                </div>
                <div className="text-left">
                  <p className="text-[11px] font-black text-foreground uppercase tracking-widest">{selectedProduct?.portionName || 'Portion'}</p>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase opacity-60">Sell by individual share</p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-[12px] font-black text-warning">{formatCurrency(Number(selectedProduct?.portionPrice))}</p>
                </div>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>


      {/* Professional Payment Modal */}
      <Dialog open={showPayment} onOpenChange={setShowPayment}>
        <DialogContent className="max-w-md bg-card border-muted-foreground/10 overflow-hidden p-0 rounded-[2rem] lg:rounded-[2.5rem]">
          <div className="p-6 lg:p-8 space-y-6 lg:space-y-8">
            <DialogHeader>
              <DialogTitle className="text-[12px] lg:text-[14px] font-black uppercase tracking-[0.2em] lg:tracking-[0.3em] text-center text-primary">Finalization Ledger</DialogTitle>
            </DialogHeader>

            <div className="text-center space-y-1 lg:space-y-2 py-3 lg:py-4 px-4 lg:px-6 bg-primary/5 rounded-[1.5rem] lg:rounded-[2rem] border border-primary/10 shadow-inner">
              <p className="text-[8px] lg:text-[10px] font-black text-muted-foreground uppercase tracking-widest opacity-60">Total Amount Due</p>
              <h2 className="text-2xl lg:text-4xl font-black text-foreground tracking-tighter tabular-nums">{formatCurrency(total)}</h2>
            </div>

            <div className="grid gap-3 lg:gap-4">
              <Button
                variant="outline"
                disabled={isProcessing}
                className="h-16 lg:h-20 justify-start gap-4 lg:gap-6 px-6 lg:px-8 bg-transparent border-muted-foreground/10 hover:border-success hover:bg-success/[0.02] rounded-2xl lg:rounded-3xl group transition-all"
                onClick={() => handlePayment("cash")}
              >
                <div className="h-8 w-8 lg:h-10 lg:w-10 rounded-lg lg:rounded-2xl bg-success/10 flex items-center justify-center text-success group-hover:bg-success group-hover:text-white transition-all shadow-lg shadow-success/5">
                  <Banknote className="h-5 w-5 lg:h-6 lg:w-6" />
                </div>
                <div className="text-left">
                  <p className="text-[10px] lg:text-[11px] font-black text-foreground uppercase tracking-widest">Espèces</p>
                  <p className="text-[8px] lg:text-[10px] font-bold text-muted-foreground uppercase opacity-60">Paiement en liquide</p>
                </div>
              </Button>

              <Button
                variant="outline"
                disabled={isProcessing}
                className="h-16 lg:h-20 justify-start gap-4 lg:gap-6 px-6 lg:px-8 bg-transparent border-muted-foreground/10 hover:border-primary hover:bg-primary/[0.02] rounded-2xl lg:rounded-3xl group transition-all"
                onClick={() => handlePayment("card")}
              >
                <div className="h-8 w-8 lg:h-10 lg:w-10 rounded-lg lg:rounded-2xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-all shadow-lg shadow-primary/5">
                  <CreditCard className="h-5 w-5 lg:h-6 lg:w-6" />
                </div>
                <div className="text-left">
                  <p className="text-[10px] lg:text-[11px] font-black text-foreground uppercase tracking-widest">Carte Bancaire</p>
                  <p className="text-[8px] lg:text-[10px] font-bold text-muted-foreground uppercase opacity-60">Carte de crédit ou débit</p>
                </div>
              </Button>

              <Button
                variant="outline"
                disabled={isProcessing}
                className="h-16 lg:h-20 justify-start gap-4 lg:gap-6 px-6 lg:px-8 bg-transparent border-muted-foreground/10 hover:border-warning hover:bg-warning/[0.02] rounded-2xl lg:rounded-3xl group transition-all"
                onClick={() => handlePayment("mobile_money")}
              >
                <div className="h-8 w-8 lg:h-10 lg:w-10 rounded-lg lg:rounded-2xl bg-warning/10 flex items-center justify-center text-warning group-hover:bg-warning group-hover:text-white transition-all shadow-lg shadow-warning/5">
                  <Smartphone className="h-5 w-5 lg:h-6 lg:w-6" />
                </div>
                <div className="text-left">
                  <p className="text-[10px] lg:text-[11px] font-black text-foreground uppercase tracking-widest">Mobile Money</p>
                  <p className="text-[8px] lg:text-[10px] font-bold text-muted-foreground uppercase opacity-60">Paiement mobile / QR</p>
                </div>
              </Button>

              {/* Credit Payment - Only for registered clients */}
              {selectedClientId !== "walk-in" && (
                <Button
                  variant="outline"
                  disabled={isProcessing}
                  className="h-16 lg:h-20 justify-start gap-4 lg:gap-6 px-6 lg:px-8 bg-transparent border-muted-foreground/10 hover:border-blue-500 hover:bg-blue-500/[0.02] rounded-2xl lg:rounded-3xl group transition-all"
                  onClick={() => handlePayment("credit")}
                >
                  <div className="h-8 w-8 lg:h-10 lg:w-10 rounded-lg lg:rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-all shadow-lg shadow-blue-500/5">
                    <Users className="h-5 w-5 lg:h-6 lg:w-6" />
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] lg:text-[11px] font-black text-foreground uppercase tracking-widest">Crédit Client</p>
                    <p className="text-[8px] lg:text-[10px] font-bold text-muted-foreground uppercase opacity-60">Vente à crédit</p>
                  </div>
                </Button>
              )}
            </div>
          </div>

          <div className="bg-muted/30 p-3 lg:p-4 border-t border-muted flex justify-center">
            {isProcessing ? (
              <div className="flex items-center gap-2 lg:gap-3 text-primary animate-pulse">
                <Loader2 className="h-3 w-3 lg:h-4 lg:w-4 animate-spin" />
                <span className="text-[8px] lg:text-[9px] font-black uppercase tracking-widest">Encrypting Transaction...</span>
              </div>
            ) : (
              <p className="text-[8px] lg:text-[9px] text-muted-foreground font-black uppercase tracking-widest opacity-40">Standard Security Protocol Active</p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Hidden Receipt Component for Printing */}
      <div style={{ display: "none" }}>
        {printData && (
          <Receipt
            ref={receiptRef}
            {...printData}
          />
        )}
      </div>
    </DashboardLayout>
  )
}
