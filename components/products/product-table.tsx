import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
} from '@/components/ui/table';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Product } from '@/types';
import { formatCurrency, cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface ProductTableProps {
    products: Product[];
    onEdit: (product: Product) => void;
    onDelete: (product: Product) => void;
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
}

const getCategoryIcon = (category: string) => {
    switch (category) {
        case 'food': return <span className="text-lg">🍱</span>;
        case 'drinks': return <span className="text-lg">🥤</span>;
        case 'desserts': return <span className="text-lg">🍦</span>;
        case 'lemonade': return <span className="text-lg">🍋</span>;
        case 'liqueur': return <span className="text-lg">🥃</span>;
        case 'whiskey': return <span className="text-lg">🥃</span>;
        case 'beer': return <span className="text-lg">🍺</span>;
        case 'wine': return <span className="text-lg">🍷</span>;
        case 'cocktails': return <span className="text-lg">🍸</span>;
        case 'coffee': return <span className="text-lg">☕</span>;
        case 'tea': return <span className="text-lg">🫖</span>;
        default: return <span className="text-lg">📦</span>;
    }
};

const getTypeIcon = (type: string) => {
    switch (type) {
        case 'countable': return <span className="text-lg">📦</span>;
        case 'menu_item': return <span className="text-lg">🍕</span>;
        case 'ingredient': return <span className="text-lg">🧪</span>;
        default: return <span className="text-lg">🗂️</span>;
    }
};

export function ProductTable({ products, onEdit, onDelete, currentPage, totalPages, onPageChange }: ProductTableProps) {
    return (
        <div className="rounded-xl border bg-card shadow-sm overflow-hidden flex flex-col h-full">
            <div className="flex-1 overflow-auto">
                <Table>
                    <TableHeader className="bg-muted/50">
                        <TableRow>
                            <TableHead className="font-semibold text-foreground px-6 py-4">Product</TableHead>
                            <TableHead className="font-semibold text-foreground">Category</TableHead>
                            <TableHead className="font-semibold text-foreground">Type</TableHead>
                            <TableHead className="text-right font-semibold text-foreground">Price</TableHead>
                            <TableHead className="text-right font-semibold text-foreground">Stock</TableHead>
                            <TableHead className="w-[80px] px-6"></TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {products.map((product) => {
                            const isLowStock = product.productType === 'countable' &&
                                product.currentStock !== null &&
                                product.minStockLevel !== null &&
                                product.currentStock <= product.minStockLevel;

                            return (
                                <TableRow key={product.id} className="hover:bg-muted/30 transition-colors group">
                                    <TableCell className="px-6 py-4">
                                        <div className="flex flex-col">
                                            <span className="font-medium text-foreground">{product.name}</span>
                                            <span className="text-xs text-muted-foreground font-mono uppercase tracking-wider">
                                                {product.sku || 'No SKU'}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <span className="text-muted-foreground/70">{getCategoryIcon(product.category)}</span>
                                            <Badge variant="secondary" className="font-normal capitalize bg-muted/50 border-transparent">
                                                {product.category}
                                            </Badge>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2 text-muted-foreground text-sm">
                                            {getTypeIcon(product.productType)}
                                            <span className="capitalize">{product.productType.replace('_', ' ')}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex flex-col items-end">
                                            <span className="font-bold text-foreground">
                                                {formatCurrency(product.sellingPrice)}
                                            </span>
                                            {product.allowPortionSelling && product.portionPrice && (
                                                <div className="flex items-center gap-1 mt-0.5">
                                                    <span className="text-[10px] text-primary font-bold uppercase tracking-tighter bg-primary/10 px-1 rounded">
                                                        {product.portionName || 'Portion'}
                                                    </span>
                                                    <span className="text-[11px] text-muted-foreground font-medium">
                                                        {formatCurrency(product.portionPrice)}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {product.productType === 'countable' ? (
                                            <div className={cn(
                                                "inline-flex flex-col items-end",
                                                isLowStock ? "text-destructive" : "text-muted-foreground"
                                            )}>
                                                <div className="flex items-center gap-1 font-bold">
                                                    {isLowStock && <span className="text-xs">🚨</span>}
                                                    {product.currentStock}
                                                </div>
                                                <span className="text-[10px] uppercase font-medium opacity-70">
                                                    Min: {product.minStockLevel}
                                                </span>
                                            </div>
                                        ) : (
                                            <span className="text-muted-foreground/30">—</span>
                                        )}
                                    </TableCell>
                                    <TableCell className="px-6 text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-9 w-9 p-0 hover:bg-muted opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <span className="sr-only">Open menu</span>
                                                    <span className="text-lg">⚙️</span>
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end" className="w-[160px]">
                                                <DropdownMenuLabel className="text-xs text-muted-foreground font-normal">Actions</DropdownMenuLabel>
                                                <DropdownMenuItem onClick={() => onEdit(product)} className="py-2 cursor-pointer">
                                                    <span className="mr-2 text-sm">📝</span>
                                                    Edit details
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem
                                                    className="text-destructive focus:text-destructive py-2 cursor-pointer"
                                                    onClick={() => onDelete(product)}
                                                >
                                                    <span className="mr-2 text-sm">🗑️</span>
                                                    Delete product
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                        {products.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} className="h-48 text-center bg-muted/10">
                                    <div className="flex flex-col items-center justify-center space-y-3">
                                        <div className="bg-muted p-4 rounded-full">
                                            <span className="text-4xl grayscale opacity-50">🍱</span>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-foreground font-semibold">No products found</p>
                                            <p className="text-sm text-muted-foreground">Start by adding your first restaurant item.</p>
                                        </div>
                                    </div>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {totalPages > 1 && (
                <div className="bg-muted/20 border-t px-6 py-4 flex items-center justify-between">
                    <p className="text-sm text-muted-foreground font-medium">
                        Page <span className="text-foreground font-bold">{currentPage}</span> of <span className="text-foreground font-bold">{totalPages}</span>
                    </p>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onPageChange(currentPage - 1)}
                            disabled={currentPage <= 1}
                            className="h-9 px-4 font-bold border-muted-foreground/10"
                        >
                            Previous
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onPageChange(currentPage + 1)}
                            disabled={currentPage >= totalPages}
                            className="h-9 px-4 font-bold border-muted-foreground/10"
                        >
                            Next
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
