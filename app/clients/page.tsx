"use client"
import { useState, useEffect } from 'react';
import { useClients } from '@/hooks/use-clients';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Client, NewClient } from '@/types';
import { toast } from 'sonner';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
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
import api from '@/lib/axios';
import { formatCurrency } from '@/lib/utils';

const clientSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email().optional().or(z.literal('')),
    phone: z.string().optional(),
    address: z.string().optional(),
});

type ClientFormValues = z.infer<typeof clientSchema>;

export default function ClientsPage() {
    const { clients, isLoading, isError, createClient, updateClient, deleteClient } = useClients();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingClient, setEditingClient] = useState<Client | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [clientCredits, setClientCredits] = useState<Record<string, { totalCredit: number; unpaidCount: number }>>({});

    const form = useForm<ClientFormValues>({
        resolver: zodResolver(clientSchema),
        defaultValues: {
            name: '',
            email: '',
            phone: '',
            address: '',
        },
    });

    const handleCreate = () => {
        setEditingClient(null);
        form.reset({
            name: '',
            email: '',
            phone: '',
            address: '',
        });
        setIsDialogOpen(true);
    };

    const handleEdit = (client: Client) => {
        setEditingClient(client);
        form.reset({
            name: client.name,
            email: client.email || '',
            phone: client.phone || '',
            address: client.address || '',
        });
        setIsDialogOpen(true);
    };

    const handleDelete = async (client: Client) => {
        if (confirm(`Êtes-vous sûr de vouloir supprimer ${client.name}?`)) {
            try {
                await deleteClient(client.id);
                toast.success('Client supprimé avec succès');
            } catch (error) {
                toast.error('Échec de la suppression du client');
                console.error(error);
            }
        }
    };

    const handleSubmit = async (data: ClientFormValues) => {
        setIsSubmitting(true);
        try {
            if (editingClient) {
                await updateClient(editingClient.id, data as Partial<Client>);
                toast.success('Client mis à jour avec succès');
            } else {
                await createClient(data as NewClient);
                toast.success('Client créé avec succès');
            }
            setIsDialogOpen(false);
            form.reset();
        } catch (error) {
            toast.error(editingClient ? 'Échec de la mise à jour du client' : 'Échec de la création du client');
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const filteredClients = clients.filter(c =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.phone?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Fetch credit balances for all clients
    useEffect(() => {
        const fetchCredits = async () => {
            const credits: Record<string, { totalCredit: number; unpaidCount: number }> = {};
            for (const client of clients) {
                try {
                    const response = await api.get(`/clients/${client.id}/credit`);
                    if (response.data.success) {
                        credits[client.id] = response.data.data;
                    }
                } catch (error) {
                    console.error(`Failed to fetch credit for client ${client.id}`, error);
                }
            }
            setClientCredits(credits);
        };

        if (clients.length > 0) {
            fetchCredits();
        }
    }, [clients]);

    if (isError) {
        return (
            <DashboardLayout title="Clients">
                <div className="flex items-center justify-center h-[50vh]">
                    <div className="text-center space-y-4">
                        <div className="bg-destructive/10 p-4 rounded-full inline-block">
                            <span className="text-3xl">🚨</span>
                        </div>
                        <h3 className="text-lg font-bold">Erreur de connexion</h3>
                        <p className="text-muted-foreground">Échec de la synchronisation de la base de données des clients.</p>
                        <Button variant="outline" onClick={() => window.location.reload()}>Réessayer</Button>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout
            title="Gestion des Clients"
            subtitle="Gérez votre base de données clients."
        >
            <div className="space-y-8">
                {/* Quick Stats */}
                <div className="grid gap-4 md:grid-cols-4">
                    <Card className="bg-card/50 backdrop-blur border-muted-foreground/10 hover:border-primary/50 transition-colors shadow-none">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-xs font-bold uppercase tracking-tight text-muted-foreground">Total Clients</CardTitle>
                            <span className="text-sm">👥</span>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold">{clients.length}</div>
                            <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1 font-medium">
                                <span className="text-[10px]">📈</span>
                                Actifs dans le système
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="bg-card/50 backdrop-blur border-muted-foreground/10 hover:border-warning/50 transition-colors shadow-none">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-xs font-bold uppercase tracking-tight text-muted-foreground">Crédit Total</CardTitle>
                            <span className="text-sm">💳</span>
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-bold text-warning">
                                {formatCurrency(Object.values(clientCredits).reduce((sum, c) => sum + c.totalCredit, 0))}
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-1 flex items-center gap-1 font-medium">
                                <span className="text-[10px]">⏳</span>
                                Montant impayé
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
                                placeholder="Rechercher des clients..."
                                className="pl-10 h-11 bg-background border-muted-foreground/10 focus:border-primary transition-all"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div className="flex items-center gap-2 w-full md:w-auto">
                            <Button onClick={handleCreate} className="w-full md:w-auto h-11 px-6 gap-2 font-bold shadow-lg shadow-primary/10">
                                <span className="text-sm">➕</span>
                                Ajouter un Client
                            </Button>
                        </div>
                    </div>

                    <div className="hidden h-full flex-1 flex-col md:flex">
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center h-96 space-y-4">
                                <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                                <p className="text-muted-foreground font-medium text-sm animate-pulse">Synchronisation des clients...</p>
                            </div>
                        ) : (
                            <div className="rounded-md border">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Nom</TableHead>
                                            <TableHead>Email</TableHead>
                                            <TableHead>Téléphone</TableHead>
                                            <TableHead>Adresse</TableHead>
                                            <TableHead className="text-right">Crédit</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredClients.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={6} className="text-center text-muted-foreground">
                                                    Aucun client trouvé
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            filteredClients.map((client) => {
                                                const credit = clientCredits[client.id];
                                                const hasCredit = credit && credit.totalCredit > 0;

                                                return (
                                                    <TableRow key={client.id}>
                                                        <TableCell className="font-medium">{client.name}</TableCell>
                                                        <TableCell>{client.email || '-'}</TableCell>
                                                        <TableCell>{client.phone || '-'}</TableCell>
                                                        <TableCell>{client.address || '-'}</TableCell>
                                                        <TableCell className="text-right">
                                                            {hasCredit ? (
                                                                <div className="flex flex-col items-end gap-1">
                                                                    <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20 font-bold">
                                                                        {formatCurrency(credit.totalCredit)}
                                                                    </Badge>
                                                                    <span className="text-[10px] text-muted-foreground">
                                                                        {credit.unpaidCount} vente{credit.unpaidCount > 1 ? 's' : ''}
                                                                    </span>
                                                                </div>
                                                            ) : (
                                                                <span className="text-muted-foreground text-sm">-</span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="text-right">
                                                            <div className="flex justify-end gap-2">
                                                                <Button
                                                                    variant="outline"
                                                                    size="sm"
                                                                    onClick={() => handleEdit(client)}
                                                                >
                                                                    ✏️ Modifier
                                                                </Button>
                                                                <Button
                                                                    variant="destructive"
                                                                    size="sm"
                                                                    onClick={() => handleDelete(client)}
                                                                >
                                                                    🗑️ Supprimer
                                                                </Button>
                                                            </div>
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })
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
                                    {editingClient ? 'Modifier le Client' : 'Nouveau Client'}
                                </DialogTitle>
                                <DialogDescription className="text-muted-foreground font-medium">
                                    {editingClient
                                        ? `Modifier les informations de "${editingClient.name}"`
                                        : 'Ajouter un nouveau client à votre base de données.'}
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
                                                    <Input placeholder="Nom du client" {...field} />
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
                                                    <Input placeholder="Adresse du client" {...field} />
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
                                                editingClient ? 'Mettre à jour' : 'Créer'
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
