"use client"
import { useState } from 'react';
import { useSuppliers } from '@/hooks/use-suppliers';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Supplier, NewSupplier } from '@/types';
import { toast } from 'sonner';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Input } from '@/components/ui/input';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form';

const supplierSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    contactPerson: z.string().optional(),
    email: z.string().email().optional().or(z.literal('')),
    phone: z.string().optional(),
    address: z.string().optional(),
});

type SupplierFormValues = z.infer<typeof supplierSchema>;

export default function SuppliersPage() {
    const { suppliers, isLoading, isError, createSupplier, updateSupplier, deleteSupplier } = useSuppliers();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const form = useForm<SupplierFormValues>({
        resolver: zodResolver(supplierSchema),
        defaultValues: {
            name: '',
            contactPerson: '',
            email: '',
            phone: '',
            address: '',
        },
    });

    const handleCreate = () => {
        setEditingSupplier(null);
        form.reset({
            name: '',
            contactPerson: '',
            email: '',
            phone: '',
            address: '',
        });
        setIsDialogOpen(true);
    };

    const handleEdit = (supplier: Supplier) => {
        setEditingSupplier(supplier);
        form.reset({
            name: supplier.name,
            contactPerson: supplier.contactPerson || '',
            email: supplier.email || '',
            phone: supplier.phone || '',
            address: supplier.address || '',
        });
        setIsDialogOpen(true);
    };

    const handleDelete = async (supplier: Supplier) => {
        if (confirm(`Êtes-vous sûr de vouloir supprimer ${supplier.name}?`)) {
            try {
                await deleteSupplier(supplier.id);
                toast.success('Fournisseur supprimé avec succès');
            } catch (error) {
                toast.error('Échec de la suppression du fournisseur');
                console.error(error);
            }
        }
    };

    const handleSubmit = async (data: SupplierFormValues) => {
        setIsSubmitting(true);
        try {
            if (editingSupplier) {
                await updateSupplier(editingSupplier.id, data as Partial<Supplier>);
                toast.success('Fournisseur mis à jour avec succès');
            } else {
                await createSupplier(data as NewSupplier);
                toast.success('Fournisseur créé avec succès');
            }
            setIsDialogOpen(false);
            form.reset();
        } catch (error) {
            toast.error(editingSupplier ? 'Échec de la mise à jour du fournisseur' : 'Échec de la création du fournisseur');
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const filteredSuppliers = suppliers.filter(s =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.contactPerson?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.phone?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (isError) {
        return (
            <DashboardLayout title="Fournisseurs">
                <div className="flex items-center justify-center h-[50vh]">
                    <div className="text-center space-y-4">
                        <div className="bg-destructive/10 p-4 rounded-full inline-block">
                            <span className="text-3xl">🚨</span>
                        </div>
                        <h3 className="text-lg font-bold">Erreur de connexion</h3>
                        <p className="text-muted-foreground">Échec de la synchronisation de la base de données des fournisseurs.</p>
                        <Button variant="outline" onClick={() => window.location.reload()}>Réessayer</Button>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout
            title="Gestion des Fournisseurs"
            subtitle="Gérez votre base de données fournisseurs."
        >
            <div className="space-y-8">
                {/* Quick Stats */}
                <div className="grid gap-4 md:grid-cols-3">
                    <Card className="bg-card/50 backdrop-blur border-muted-foreground/10 hover:border-primary/50 transition-colors shadow-none">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-xs font-bold uppercase tracking-tight text-muted-foreground">Total Fournisseurs</CardTitle>
                            <span className="text-sm">🏭</span>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold">{suppliers.length}</div>
                            <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1 font-medium">
                                <span className="text-[10px]">📈</span>
                                Actifs dans le système
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Action Bar & Table */}
                <div className="space-y-4">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-muted/20 p-4 rounded-xl border border-muted">
                        <div className="relative w-full md:w-96 group">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground group-focus-within:text-primary transition-colors">🔍</span>
                            <Input
                                placeholder="Rechercher des fournisseurs..."
                                className="pl-10 h-11 bg-background border-muted-foreground/10 focus:border-primary transition-all"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div className="flex items-center gap-2 w-full md:w-auto">
                            <Button onClick={handleCreate} className="w-full md:w-auto h-11 px-6 gap-2 font-bold shadow-lg shadow-primary/10">
                                <span className="text-sm">➕</span>
                                Ajouter un Fournisseur
                            </Button>
                        </div>
                    </div>

                    <div className="hidden h-full flex-1 flex-col md:flex">
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center h-96 space-y-4">
                                <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                                <p className="text-muted-foreground font-medium text-sm animate-pulse">Synchronisation des fournisseurs...</p>
                            </div>
                        ) : (
                            <div className="rounded-md border">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Nom</TableHead>
                                            <TableHead>Personne de Contact</TableHead>
                                            <TableHead>Email</TableHead>
                                            <TableHead>Téléphone</TableHead>
                                            <TableHead>Adresse</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredSuppliers.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={6} className="text-center text-muted-foreground">
                                                    Aucun fournisseur trouvé
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            filteredSuppliers.map((supplier) => (
                                                <TableRow key={supplier.id}>
                                                    <TableCell className="font-medium">{supplier.name}</TableCell>
                                                    <TableCell>{supplier.contactPerson || '-'}</TableCell>
                                                    <TableCell>{supplier.email || '-'}</TableCell>
                                                    <TableCell>{supplier.phone || '-'}</TableCell>
                                                    <TableCell>{supplier.address || '-'}</TableCell>
                                                    <TableCell className="text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => handleEdit(supplier)}
                                                            >
                                                                ✏️ Modifier
                                                            </Button>
                                                            <Button
                                                                variant="destructive"
                                                                size="sm"
                                                                onClick={() => handleDelete(supplier)}
                                                            >
                                                                🗑️ Supprimer
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </div>
                </div>

                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogContent className="sm:max-w-[550px] p-0 overflow-hidden border-none shadow-2xl">
                        <div className="bg-primary/5 px-6 py-6 border-b border-primary/10">
                            <DialogHeader>
                                <DialogTitle className="text-2xl font-bold tracking-tight">
                                    {editingSupplier ? 'Modifier le Fournisseur' : 'Nouveau Fournisseur'}
                                </DialogTitle>
                                <DialogDescription className="text-muted-foreground font-medium">
                                    {editingSupplier
                                        ? `Modifier les informations de "${editingSupplier.name}"`
                                        : 'Ajouter un nouveau fournisseur à votre base de données.'}
                                </DialogDescription>
                            </DialogHeader>
                        </div>
                        <div className="px-6 py-6">
                            <Form {...form}>
                                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                                    <FormField
                                        control={form.control}
                                        name="name"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Nom *</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Nom du fournisseur" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="contactPerson"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Personne de Contact</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Nom de la personne de contact" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="email"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Email</FormLabel>
                                                <FormControl>
                                                    <Input type="email" placeholder="email@example.com" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="phone"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Téléphone</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="+257..." {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="address"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Adresse</FormLabel>
                                                <FormControl>
                                                    <Input placeholder="Adresse du fournisseur" {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                                    <div className="flex justify-end space-x-3 pt-4 border-t border-muted">
                                        <Button type="button" variant="ghost" onClick={() => setIsDialogOpen(false)}>
                                            Annuler
                                        </Button>
                                        <Button type="submit" disabled={isSubmitting}>
                                            {isSubmitting ? (
                                                <span className="flex items-center gap-2">
                                                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-background border-t-transparent" />
                                                    Enregistrement...
                                                </span>
                                            ) : (
                                                editingSupplier ? 'Mettre à jour' : 'Créer'
                                            )}
                                        </Button>
                                    </div>
                                </form>
                            </Form>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </DashboardLayout>
    );
}
