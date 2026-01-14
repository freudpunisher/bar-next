"use client"

import { useState } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { AppHeader } from "@/components/app-header"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"

const inventory = [
  {
    id: 1,
    name: "Corona Extra",
    category: "Beer",
    sku: "BEV-001",
    stock: 48,
    minStock: 20,
    sellingPrice: 6.0,
    unit: "bottles",
    supplier: "Global Beverages",
  },
  {
    id: 2,
    name: "Heineken",
    category: "Beer",
    sku: "BEV-002",
    stock: 52,
    minStock: 20,
    sellingPrice: 6.0,
    unit: "bottles",
    supplier: "Global Beverages",
  },
  {
    id: 3,
    name: "Jack Daniels",
    category: "Spirits",
    sku: "BEV-003",
    stock: 3,
    minStock: 10,
    sellingPrice: 55.0,
    unit: "bottles",
    supplier: "Premium Spirits Co",
  },
  {
    id: 4,
    name: "Mojito Mix",
    category: "Cocktails",
    sku: "BEV-004",
    stock: 24,
    minStock: 15,
    sellingPrice: 9.0,
    unit: "servings",
    supplier: "Cocktail Supplies",
  },
  {
    id: 5,
    name: "Classic Burger",
    category: "Burgers",
    sku: "FOOD-001",
    stock: 28,
    minStock: 20,
    sellingPrice: 12.0,
    unit: "servings",
    supplier: "Fresh Foods Inc",
  },
  {
    id: 6,
    name: "Buffalo Wings",
    category: "Appetizers",
    sku: "FOOD-002",
    stock: 35,
    minStock: 25,
    sellingPrice: 9.0,
    unit: "servings",
    supplier: "Fresh Foods Inc",
  },
  {
    id: 7,
    name: "Lime Juice",
    category: "Beverages",
    sku: "BEV-005",
    stock: 2,
    minStock: 5,
    sellingPrice: 15.0,
    unit: "liters",
    supplier: "Cocktail Supplies",
  },
  {
    id: 8,
    name: "Burger Buns",
    category: "Ingredients",
    sku: "ING-001",
    stock: 15,
    minStock: 50,
    sellingPrice: 0.0,
    unit: "pcs",
    supplier: "Bakery Wholesale",
  },
]

const stockMovement = [
  { date: "2024-12-22", type: "out", item: "Corona Extra", quantity: 12, reason: "Sales" },
  { date: "2024-12-22", type: "in", item: "Heineken", quantity: 24, reason: "Purchase" },
  { date: "2024-12-21", type: "out", item: "Classic Burger", quantity: 8, reason: "Sales" },
  { date: "2024-12-21", type: "in", item: "Buffalo Wings", quantity: 15, reason: "Purchase" },
  { date: "2024-12-21", type: "out", item: "Jack Daniels", quantity: 2, reason: "Sales" },
]

const purchases = [
  {
    id: 1,
    date: "2024-12-23",
    supplier: "Global Beverages",
    items: [
      { product: "Corona Extra", quantity: 24, costPrice: 4.0 },
      { product: "Heineken", quantity: 24, costPrice: 4.0 },
    ],
    totalAmount: 192.0,
    status: "completed",
  },
  {
    id: 2,
    date: "2024-12-22",
    supplier: "Premium Spirits Co",
    items: [{ product: "Jack Daniels", quantity: 12, costPrice: 35.0 }],
    totalAmount: 420.0,
    status: "completed",
  },
  {
    id: 3,
    date: "2024-12-21",
    supplier: "Fresh Foods Inc",
    items: [
      { product: "Classic Burger", quantity: 30, costPrice: 7.0 },
      { product: "Buffalo Wings", quantity: 20, costPrice: 5.0 },
    ],
    totalAmount: 310.0,
    status: "completed",
  },
  {
    id: 4,
    date: "2024-12-20",
    supplier: "Cocktail Supplies",
    items: [
      { product: "Mojito Mix", quantity: 15, costPrice: 3.0 },
      { product: "Lime Juice", quantity: 10, costPrice: 8.0 },
    ],
    totalAmount: 125.0,
    status: "pending",
  },
]

export default function InventoryPage() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [activeTab, setActiveTab] = useState("products")
  const [searchQuery, setSearchQuery] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [showAddProduct, setShowAddProduct] = useState(false)
  const [productItems, setProductItems] = useState([
    { name: "", category: "", sku: "", stock: 0, minStock: 0, sellingPrice: 0, unit: "", supplier: "" },
  ])

  const filteredInventory = inventory.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = categoryFilter === "all" || item.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  const lowStockItems = inventory.filter((item) => item.stock < item.minStock)
  const totalValue = inventory.reduce((sum, item) => sum + item.stock * item.sellingPrice, 0)

  const addProductItem = () => {
    setProductItems([
      ...productItems,
      { name: "", category: "", sku: "", stock: 0, minStock: 0, sellingPrice: 0, unit: "", supplier: "" },
    ])
  }

  const removeProductItem = (index: number) => {
    if (productItems.length > 1) {
      setProductItems(productItems.filter((_, i) => i !== index))
    }
  }

  const updateProductItem = (index: number, field: string, value: string | number) => {
    const updated = [...productItems]
    updated[index] = { ...updated[index], [field]: value }
    setProductItems(updated)
  }

  return (
    <div className="flex min-h-screen">
      <AppSidebar isCollapsed={isSidebarCollapsed} onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)} />
      <div className={cn("flex-1 transition-all duration-300", isSidebarCollapsed ? "pl-16" : "pl-64")}>
        <AppHeader title="Inventory" subtitle="Manage products, stock levels, and suppliers" />
        <main className="space-y-4 p-6">
          {/* Stats */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="bg-card">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Products</p>
                    <span className="text-2xl font-bold text-foreground">{inventory.length}</span>
                  </div>
                  <span className="text-3xl">📦</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Low Stock Items</p>
                    <p className="text-2xl font-bold text-destructive">{lowStockItems.length}</p>
                  </div>
                  <span className="text-3xl">📉</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Value</p>
                    <span className="text-2xl font-bold text-foreground">${totalValue.toFixed(2)}</span>
                  </div>
                  <span className="text-3xl">📈</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="bg-card">
              <TabsTrigger value="products">Products</TabsTrigger>
              <TabsTrigger value="movement">Stock Movement</TabsTrigger>
            </TabsList>

            <TabsContent value="products" className="space-y-4">
              {/* Filters */}
              <Card className="bg-card">
                <CardContent className="p-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative flex-1 min-w-[200px]">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">🔍</span>
                      <Input
                        placeholder="Search products..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-background pl-9 text-foreground"
                      />
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant={categoryFilter === "all" ? "default" : "outline"}
                        onClick={() => setCategoryFilter("all")}
                        className={categoryFilter !== "all" ? "bg-transparent" : ""}
                      >
                        All
                      </Button>
                      <Button
                        variant={categoryFilter === "Beer" ? "default" : "outline"}
                        onClick={() => setCategoryFilter("Beer")}
                        className={categoryFilter !== "Beer" ? "bg-transparent" : ""}
                      >
                        Beer
                      </Button>
                      <Button
                        variant={categoryFilter === "Food" ? "default" : "outline"}
                        onClick={() => setCategoryFilter("Food")}
                        className={categoryFilter !== "Food" ? "bg-transparent" : ""}
                      >
                        Food
                      </Button>
                    </div>

                    <Button onClick={() => setShowAddProduct(true)} className="gap-2 ml-auto">
                      <span className="text-sm">➕</span>
                      Add Product
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Inventory Table */}
              <Card className="bg-card">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border bg-muted/50">
                          <th className="p-4 text-left text-sm font-semibold text-foreground">Product</th>
                          <th className="p-4 text-left text-sm font-semibold text-foreground">SKU</th>
                          <th className="p-4 text-left text-sm font-semibold text-foreground">Category</th>
                          <th className="p-4 text-left text-sm font-semibold text-foreground">Stock</th>
                          <th className="p-4 text-left text-sm font-semibold text-foreground">Selling Price</th>
                          <th className="p-4 text-left text-sm font-semibold text-foreground">Supplier</th>
                          <th className="p-4 text-left text-sm font-semibold text-foreground">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredInventory.map((item) => (
                          <tr key={item.id} className="border-b border-border hover:bg-muted/30">
                            <td className="p-4">
                              <div>
                                <p className="font-medium text-foreground">{item.name}</p>
                                <p className="text-xs text-muted-foreground">{item.unit}</p>
                              </div>
                            </td>
                            <td className="p-4">
                              <span className="font-mono text-sm text-muted-foreground">{item.sku}</span>
                            </td>
                            <td className="p-4">
                              <Badge variant="secondary">{item.category}</Badge>
                            </td>
                            <td className="p-4">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`font-semibold ${item.stock < item.minStock ? "text-destructive" : "text-foreground"}`}
                                >
                                  {item.stock}
                                </span>
                                {item.stock < item.minStock && (
                                  <Badge variant="destructive" className="text-xs">
                                    Low
                                  </Badge>
                                )}
                              </div>
                            </td>
                            <td className="p-4">
                              <span className="font-medium text-foreground">${item.sellingPrice.toFixed(2)}</span>
                            </td>
                            <td className="p-4">
                              <span className="text-sm text-muted-foreground">{item.supplier}</span>
                            </td>
                            <td className="p-4">
                              <Button variant="ghost" size="sm" className="gap-2">
                                <span className="text-sm">📝</span>
                                Edit
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="movement" className="space-y-4">
              {/* Stock Movement Table */}
              <Card className="bg-card">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border bg-muted/50">
                          <th className="p-4 text-left text-sm font-semibold text-foreground">Date</th>
                          <th className="p-4 text-left text-sm font-semibold text-foreground">Type</th>
                          <th className="p-4 text-left text-sm font-semibold text-foreground">Item</th>
                          <th className="p-4 text-left text-sm font-semibold text-foreground">Quantity</th>
                          <th className="p-4 text-left text-sm font-semibold text-foreground">Reason</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stockMovement.map((movement, index) => (
                          <tr key={index} className="border-b border-border hover:bg-muted/30">
                            <td className="p-4">
                              <span className="text-sm text-foreground">{movement.date}</span>
                            </td>
                            <td className="p-4">
                              <Badge
                                variant="secondary"
                                className={
                                  movement.type === "in"
                                    ? "bg-success/20 text-success"
                                    : "bg-destructive/20 text-destructive"
                                }
                              >
                                {movement.type === "in" ? "Stock In" : "Stock Out"}
                              </Badge>
                            </td>
                            <td className="p-4">
                              <span className="font-medium text-foreground">{movement.item}</span>
                            </td>
                            <td className="p-4">
                              <span
                                className={`font-semibold ${movement.type === "in" ? "text-success" : "text-destructive"}`}
                              >
                                {movement.type === "in" ? "+" : "-"}
                                {movement.quantity}
                              </span>
                            </td>
                            <td className="p-4">
                              <span className="text-sm text-muted-foreground">{movement.reason}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>

      {/* Add Product Modal */}
      <Dialog open={showAddProduct} onOpenChange={setShowAddProduct}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-card">
          <DialogHeader>
            <DialogTitle className="text-foreground">Add New Products</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            {productItems.map((item, index) => (
              <Card key={index} className="bg-muted/30">
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-semibold text-foreground">Product {index + 1}</h4>
                    {productItems.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeProductItem(index)}
                        className="text-destructive hover:text-destructive"
                      >
                        <span className="text-sm">🗑️</span>
                      </Button>
                    )}
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor={`name-${index}`} className="text-foreground">
                        Product Name
                      </Label>
                      <Input
                        id={`name-${index}`}
                        value={item.name}
                        onChange={(e) => updateProductItem(index, "name", e.target.value)}
                        className="bg-background text-foreground"
                        placeholder="e.g., Corona Extra"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`category-${index}`} className="text-foreground">
                        Category
                      </Label>
                      <Select
                        value={item.category}
                        onValueChange={(value) => updateProductItem(index, "category", value)}
                      >
                        <SelectTrigger className="bg-background text-foreground">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Beer">Beer</SelectItem>
                          <SelectItem value="Spirits">Spirits</SelectItem>
                          <SelectItem value="Cocktails">Cocktails</SelectItem>
                          <SelectItem value="Burgers">Burgers</SelectItem>
                          <SelectItem value="Appetizers">Appetizers</SelectItem>
                          <SelectItem value="Beverages">Beverages</SelectItem>
                          <SelectItem value="Ingredients">Ingredients</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`sku-${index}`} className="text-foreground">
                        SKU
                      </Label>
                      <Input
                        id={`sku-${index}`}
                        value={item.sku}
                        onChange={(e) => updateProductItem(index, "sku", e.target.value)}
                        className="bg-background text-foreground"
                        placeholder="e.g., BEV-001"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`unit-${index}`} className="text-foreground">
                        Unit
                      </Label>
                      <Input
                        id={`unit-${index}`}
                        value={item.unit}
                        onChange={(e) => updateProductItem(index, "unit", e.target.value)}
                        className="bg-background text-foreground"
                        placeholder="e.g., bottles"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`stock-${index}`} className="text-foreground">
                        Initial Stock
                      </Label>
                      <Input
                        id={`stock-${index}`}
                        type="number"
                        value={item.stock}
                        onChange={(e) => updateProductItem(index, "stock", Number(e.target.value))}
                        className="bg-background text-foreground"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`minStock-${index}`} className="text-foreground">
                        Minimum Stock
                      </Label>
                      <Input
                        id={`minStock-${index}`}
                        type="number"
                        value={item.minStock}
                        onChange={(e) => updateProductItem(index, "minStock", Number(e.target.value))}
                        className="bg-background text-foreground"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor={`sellingPrice-${index}`} className="text-foreground">
                        Selling Price ($)
                      </Label>
                      <Input
                        id={`sellingPrice-${index}`}
                        type="number"
                        step="0.01"
                        value={item.sellingPrice}
                        onChange={(e) => updateProductItem(index, "sellingPrice", Number(e.target.value))}
                        className="bg-background text-foreground"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor={`supplier-${index}`} className="text-foreground">
                        Supplier
                      </Label>
                      <Input
                        id={`supplier-${index}`}
                        value={item.supplier}
                        onChange={(e) => updateProductItem(index, "supplier", e.target.value)}
                        className="bg-background text-foreground"
                        placeholder="e.g., Global Beverages"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            <Button onClick={addProductItem} variant="outline" className="w-full bg-transparent">
              <span className="text-sm mr-2">➕</span>
              Add Another Product
            </Button>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowAddProduct(false)}>
                Cancel
              </Button>
              <Button onClick={() => setShowAddProduct(false)}>Save Products</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
