import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Product, NewProduct } from '@/types';
import { useEffect } from 'react';
import { Switch } from '@/components/ui/switch';
import { cn } from '@/lib/utils';


const productSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    category: z.enum(['drinks', 'food', 'desserts', 'lemonade', 'liqueur', 'whiskey', 'beer', 'wine', 'cocktails', 'coffee', 'tea', 'other']),
    productType: z.enum(['countable', 'menu_item', 'ingredient']),
    sellingPrice: z.coerce.number().optional().nullable(),
    currentStock: z.coerce.number().int().default(0),
    minStockLevel: z.coerce.number().int().default(10),
    allowPortionSelling: z.boolean().default(false),
    portionName: z.string().optional(),
    portionPrice: z.coerce.number().optional(),
    portionsPerUnit: z.coerce.number().int().optional(),
});

type ProductFormValues = z.infer<typeof productSchema>;

interface ProductFormProps {
    initialData?: Product | null;
    onSubmit: (data: NewProduct) => void;
    onCancel: () => void;
    isSubmitting?: boolean;
}

export function ProductForm({ initialData, onSubmit, onCancel, isSubmitting }: ProductFormProps) {
    const form = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema),
        defaultValues: {
            name: '',
            category: 'food',
            productType: 'menu_item',
            sellingPrice: 0,
            currentStock: 0,
            minStockLevel: 10,
            allowPortionSelling: false,
            portionName: 'Gode',
            portionPrice: 0,
            portionsPerUnit: 1,
        },
    });

    useEffect(() => {
        if (initialData) {
            form.reset({
                name: initialData.name,
                category: initialData.category as any,
                productType: initialData.productType as any,
                sellingPrice: initialData.sellingPrice ? Number(initialData.sellingPrice) : 0,
                currentStock: initialData.currentStock ? Number(initialData.currentStock) : 0,
                minStockLevel: initialData.minStockLevel ? Number(initialData.minStockLevel) : 10,
                allowPortionSelling: initialData.allowPortionSelling || false,
                portionName: initialData.portionName || 'Gode',
                portionPrice: initialData.portionPrice ? Number(initialData.portionPrice) : 0,
                portionsPerUnit: initialData.portionsPerUnit || 1,
            });
        }
    }, [initialData, form]);

    const handleSubmit = (values: ProductFormValues) => {
        const submissionData: any = {
            ...values,
            sellingPrice: values.sellingPrice?.toString(),
            portionPrice: values.allowPortionSelling ? values.portionPrice?.toString() : null,
            portionName: values.allowPortionSelling ? values.portionName : null,
            portionsPerUnit: values.allowPortionSelling ? values.portionsPerUnit : null,
        };
        onSubmit(submissionData);
    };

    const productType = form.watch('productType');

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                <div className="space-y-4">
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-sm">🏷️</span>
                                    <FormLabel className="text-sm font-semibold">Product Name</FormLabel>
                                </div>
                                <FormControl>
                                    <Input placeholder="e.g. Cappuccino, Wagyu Burger..." className="h-10 border-muted-foreground/20 focus:border-primary" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                            control={form.control}
                            name="category"
                            render={({ field }) => (
                                <FormItem>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-sm">📂</span>
                                        <FormLabel className="text-sm font-semibold">Category</FormLabel>
                                    </div>
                                    <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                                        <FormControl>
                                            <SelectTrigger className="h-10 border-muted-foreground/20">
                                                <SelectValue placeholder="Select category" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="food">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm">🍱</span>
                                                    <span>Food</span>
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="drinks">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm">🥤</span>
                                                    <span>Drinks</span>
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="lemonade">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm">🍋</span>
                                                    <span>Lemonade</span>
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="liqueur">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm">🥃</span>
                                                    <span>Liqueur</span>
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="whiskey">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm">🥃</span>
                                                    <span>Whiskey</span>
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="beer">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm">🍺</span>
                                                    <span>Beer</span>
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="wine">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm">🍷</span>
                                                    <span>Wine</span>
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="cocktails">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm">🍸</span>
                                                    <span>Cocktails</span>
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="desserts">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm">🍦</span>
                                                    <span>Desserts</span>
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="coffee">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm">☕</span>
                                                    <span>Coffee</span>
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="tea">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm">🫖</span>
                                                    <span>Tea</span>
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="other">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm">📦</span>
                                                    <span>Other</span>
                                                </div>
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="productType"
                            render={({ field }) => (
                                <FormItem>
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-sm">📦</span>
                                        <FormLabel className="text-sm font-semibold">Product Type</FormLabel>
                                    </div>
                                    <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                                        <FormControl>
                                            <SelectTrigger className="h-10 border-muted-foreground/20">
                                                <SelectValue placeholder="Select type" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="menu_item">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm">🍕</span>
                                                    <span>Menu Item</span>
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="ingredient">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm">🧪</span>
                                                    <span>Ingredient</span>
                                                </div>
                                            </SelectItem>
                                            <SelectItem value="countable">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm">📦</span>
                                                    <span>Countable</span>
                                                </div>
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                </div>

                {productType !== 'ingredient' && (
                    <div className="bg-muted/30 p-4 rounded-lg space-y-4 border border-muted">
                        <div className="flex items-center justify-between gap-2 text-primary font-bold text-xs uppercase tracking-wider mb-2">
                            <div className="flex items-center gap-2">
                                <span className="text-xs">💰</span>
                                Pricing Strategy
                            </div>
                            {['drinks', 'lemonade', 'liqueur', 'whiskey', 'beer', 'wine', 'cocktails'].includes(form.watch('category')) && (
                                <FormField
                                    control={form.control}
                                    name="allowPortionSelling"
                                    render={({ field }) => (
                                        <FormItem className="flex flex-row items-center space-x-2 space-y-0">
                                            <FormControl>
                                                <Switch
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                    className="data-[state=checked]:bg-primary"
                                                />
                                            </FormControl>
                                            <FormLabel className="text-[10px] font-bold cursor-pointer">SELL BY PORTION / GLASS</FormLabel>
                                        </FormItem>
                                    )}
                                />
                            )}
                        </div>

                        <div className={cn(
                            "grid gap-6",
                            form.watch('allowPortionSelling') ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1"
                        )}>
                            <FormField
                                control={form.control}
                                name="sellingPrice"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-xs text-muted-foreground uppercase font-medium">
                                            {form.watch('allowPortionSelling') ? "Unit / Bottle Price" : "Selling Price"}
                                        </FormLabel>
                                        <FormControl>
                                            <div className="relative">
                                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs font-bold">FBU</span>
                                                <Input type="number" step="0.01" className="pl-12 h-10 bg-background" {...field} value={field.value ?? ''} onChange={e => field.onChange(e.target.valueAsNumber)} />
                                            </div>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            {form.watch('allowPortionSelling') && (
                                <div className="grid grid-cols-2 gap-4 bg-primary/5 p-3 rounded-md border border-primary/10 animate-in fade-in slide-in-from-top-2">
                                    <FormField
                                        control={form.control}
                                        name="portionName"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-[10px] text-primary uppercase font-bold">Portion Label</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger className="h-9 text-xs bg-background border-primary/20">
                                                            <SelectValue placeholder="Label" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="Gode">Gode</SelectItem>
                                                        <SelectItem value="Glass">Glass</SelectItem>
                                                        <SelectItem value="Shot">Shot</SelectItem>
                                                        <SelectItem value="Half-Glass">Half-Glass</SelectItem>
                                                        <SelectItem value="Bottle">Bottle</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="portionPrice"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="text-[10px] text-primary uppercase font-bold">Portion Price</FormLabel>
                                                <FormControl>
                                                    <div className="relative">
                                                        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-[8px] font-bold">FBU</span>
                                                        <Input type="number" step="0.01" className="pl-8 h-9 text-xs bg-background" {...field} value={field.value ?? ''} onChange={e => field.onChange(e.target.valueAsNumber)} />
                                                    </div>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="portionsPerUnit"
                                        render={({ field }) => (
                                            <FormItem className="col-span-2">
                                                <FormLabel className="text-[10px] text-primary uppercase font-bold">Portions per Unit (Conversion Factor)</FormLabel>
                                                <div className="flex items-center gap-3">
                                                    <FormControl>
                                                        <Input type="number" className="h-9 text-xs bg-background w-20" {...field} value={field.value ?? 1} onChange={e => field.onChange(e.target.valueAsNumber)} />
                                                    </FormControl>
                                                    <span className="text-[10px] text-muted-foreground italic">
                                                        1 Bottle yield {field.value || 0} {form.watch('portionName') || 'portions'}
                                                    </span>
                                                </div>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {productType === 'countable' && (
                    <div className="bg-primary/5 p-4 rounded-lg space-y-4 border border-primary/10">
                        <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-wider mb-2">
                            <span className="text-xs">🏪</span>
                            Inventory Strategy
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <FormField
                                control={form.control}
                                name="currentStock"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-xs text-muted-foreground uppercase font-medium">Initial Stock</FormLabel>
                                        <FormControl>
                                            <Input type="number" className="h-10 bg-background" {...field} value={field.value ?? 0} onChange={e => field.onChange(e.target.valueAsNumber)} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />

                            <FormField
                                control={form.control}
                                name="minStockLevel"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel className="text-xs text-muted-foreground uppercase font-medium">Low Stock Alert Level</FormLabel>
                                        <FormControl>
                                            <Input type="number" className="h-10 bg-background" {...field} value={field.value ?? 10} onChange={e => field.onChange(e.target.valueAsNumber)} />
                                        </FormControl>
                                        <FormDescription className="text-[10px]">
                                            We'll notify you when stock drops below this.
                                        </FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                    </div>
                )}

                <div className="flex justify-end space-x-3 pt-6 border-t border-muted">
                    <Button type="button" variant="ghost" onClick={onCancel} className="h-11 px-6">
                        Cancel
                    </Button>
                    <Button type="submit" disabled={isSubmitting} className="h-11 px-8 font-bold shadow-lg shadow-primary/20">
                        {isSubmitting ? (
                            <span className="flex items-center gap-2">
                                <span className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                                Saving...
                            </span>
                        ) : (
                            initialData ? 'Update Product' : 'Create Product'
                        )}
                    </Button>
                </div>
            </form>
        </Form>
    );
}
