
"use client"
import { useState, useMemo } from 'react';
import { useProducts } from '@/hooks/use-products';
import { ProductTable } from '@/components/products/product-table';
import { ProductForm } from '@/components/products/product-form';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Plus,
  Search
} from 'lucide-react';
import { Product, NewProduct } from '@/types';
import { toast } from 'sonner';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Input } from '@/components/ui/input';

export default function ProductsPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const { products, meta, isLoading, isError, createProduct, updateProduct, deleteProduct } = useProducts(currentPage, 10);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Calculate statistics (total reflects current database state)
  const stats = useMemo(() => {
    if (!products) return { total: 0, lowStock: 0, categories: 0 };

    const lowStock = products.filter(p =>
      p.productType === 'countable' &&
      p.currentStock !== null &&
      p.minStockLevel !== null &&
      p.currentStock <= p.minStockLevel
    ).length;

    const categories = new Set(products.map(p => p.category)).size;

    return {
      total: meta?.total || products.length,
      lowStock,
      categories
    };
  }, [products, meta]);

  // Filter products based on search
  const filteredProducts = useMemo(() => {
    if (!products) return [];
    if (!searchQuery) return products;
    return products.filter(p =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [products, searchQuery]);

  const handleCreate = () => {
    setEditingProduct(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setIsDialogOpen(true);
  };

  const handleDelete = async (product: Product) => {
    if (confirm(`Are you sure you want to delete ${product.name}?`)) {
      try {
        await deleteProduct(product.id);
        toast.success('Product deleted successfully');
      } catch (error) {
        toast.error('Failed to delete product');
        console.error(error);
      }
    }
  };

  const handleSubmit = async (data: NewProduct) => {
    setIsSubmitting(true);
    try {
      if (editingProduct) {
        await updateProduct(editingProduct.id, data);
        toast.success('Product updated successfully');
      } else {
        await createProduct(data);
        toast.success('Product created successfully');
      }
      setIsDialogOpen(false);
    } catch (error) {
      toast.error(editingProduct ? 'Failed to update product' : 'Failed to create product');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isError) {
    return (
      <DashboardLayout title="Products">
        <div className="flex items-center justify-center h-[50vh]">
          <div className="text-center space-y-4">
            <div className="bg-destructive/10 p-4 rounded-full inline-block">
              <span className="text-3xl">🚨</span>
            </div>
            <h3 className="text-lg font-bold">Connection Error</h3>
            <p className="text-muted-foreground">Failed to synchronize products database.</p>
            <Button variant="outline" onClick={() => window.location.reload()}>Retry Connection</Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Inventory Hub"
      subtitle="Comprehensive control over your restaurant assets."
    >
      <div className="space-y-8">
        {/* Quick Stats Grid */}
        <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-3">
          <Card className="bg-card/50 backdrop-blur border-muted-foreground/10 hover:border-primary/50 transition-colors shadow-none">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-bold uppercase tracking-tight text-muted-foreground">Catalog items</CardTitle>
              <span className="text-sm">📦</span>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.total}</div>
              <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1 font-medium">
                <span className="text-[10px]">📈</span>
                Active in listing
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur border-muted-foreground/10 hover:border-destructive/50 transition-colors shadow-none">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-bold uppercase tracking-tight text-muted-foreground">Critical Stock</CardTitle>
              <span className={stats.lowStock > 0 ? "text-sm animate-pulse" : "text-sm grayscale opacity-50"}>🚨</span>
            </CardHeader>
            <CardContent>
              <div className={`text-3xl font-bold ${stats.lowStock > 0 ? "text-destructive" : ""}`}>{stats.lowStock}</div>
              <p className="text-[10px] text-muted-foreground mt-1 font-medium italic">
                {stats.lowStock > 0 ? "Require replenishment" : "Inventory levels healthy"}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-card/50 backdrop-blur border-muted-foreground/10 hover:border-primary/50 transition-colors shadow-none">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-bold uppercase tracking-tight text-muted-foreground">Assortment</CardTitle>
              <span className="text-sm">📂</span>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.categories}</div>
              <p className="text-[10px] text-muted-foreground mt-1 font-medium">
                Unique item groups
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Action Bar & Table Section */}
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-muted/20 p-4 rounded-xl border border-muted">
            <div className="relative w-full md:w-96 group">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground group-focus-within:text-primary transition-colors">🔍</span>
              <Input
                placeholder="Search products, categories..."
                className="pl-10 h-11 bg-background border-muted-foreground/10 focus:border-primary transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
              <Button onClick={handleCreate} className="w-full md:w-auto h-11 px-6 gap-2 font-bold shadow-lg shadow-primary/10">
                <span className="text-sm">➕</span>
                Add New Product
              </Button>
            </div>
          </div>

          <div className="hidden h-full flex-1 flex-col md:flex">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-96 space-y-4">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                <p className="text-muted-foreground font-medium text-sm animate-pulse">Synchronizing inventory...</p>
              </div>
            ) : (
              <ProductTable
                products={filteredProducts}
                onEdit={handleEdit}
                onDelete={handleDelete}
                currentPage={currentPage}
                totalPages={meta?.totalPages || 1}
                onPageChange={setCurrentPage}
              />
            )}
          </div>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="sm:max-w-[650px] p-0 overflow-hidden border-none shadow-2xl">
            <div className="bg-primary/5 px-6 py-6 border-b border-primary/10">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold tracking-tight">
                  {editingProduct ? 'Update Inventory Item' : 'Register New Item'}
                </DialogTitle>
                <DialogDescription className="text-muted-foreground font-medium">
                  {editingProduct
                    ? `Modify core attributes for "${editingProduct.name}"`
                    : 'Add a new product to your restaurant library.'}
                </DialogDescription>
              </DialogHeader>
            </div>
            <div className="px-6 py-6">
              <ProductForm
                initialData={editingProduct}
                onSubmit={handleSubmit}
                onCancel={() => setIsDialogOpen(false)}
                isSubmitting={isSubmitting}
              />
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
