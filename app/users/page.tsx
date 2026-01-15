"use client"
import { useState, useMemo } from 'react';
import { useUsers } from '@/hooks/use-users';
import { UserTable } from '@/components/users/user-table';
import { UserForm } from '@/components/users/user-form';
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
    UserPlus,
    Search,
    Users,
    ShieldAlert,
    UserCheck
} from 'lucide-react';
import { User, NewUser } from '@/types';
import { toast } from 'sonner';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Input } from '@/components/ui/input';

export default function UsersPage() {
    const { users, isLoading, isError, createUser, updateUser, disableUser } = useUsers();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    const stats = useMemo(() => {
        if (!users) return { total: 0, active: 0, staff: 0 };
        const active = users.filter(u => u.isActive).length;
        return {
            total: users.length,
            active,
            staff: users.filter(u => u.role !== 'admin').length
        };
    }, [users]);

    const filteredUsers = useMemo(() => {
        if (!users) return [];
        if (!searchQuery) return users;
        return users.filter(u =>
            u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            u.email.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [users, searchQuery]);

    const handleCreate = () => {
        setEditingUser(null);
        setIsDialogOpen(true);
    };

    const handleEdit = (user: User) => {
        setEditingUser(user);
        setIsDialogOpen(true);
    };

    const handleToggleStatus = async (user: User) => {
        try {
            await updateUser(user.id, { isActive: !user.isActive });
            toast.success(`User ${user.isActive ? 'disabled' : 'enabled'} successfully`);
        } catch (error) {
            toast.error('Failed to update user status');
        }
    };

    const handleSubmit = async (data: any) => {
        setIsSubmitting(true);
        try {
            if (editingUser) {
                // If password is empty, don't send it
                if (!data.password) delete data.password;
                await updateUser(editingUser.id, data);
                toast.success('User updated successfully');
            } else {
                await createUser(data);
                toast.success('User registered successfully');
            }
            setIsDialogOpen(false);
        } catch (error: any) {
            toast.error(error.response?.data?.error || 'Failed to save user');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isError) return <div className="p-8 text-center text-red-500 font-bold">Failed to load staff data.</div>;

    return (
        <DashboardLayout title="Staff Management" subtitle="Manage system users, roles, and platform access">
            <div className="space-y-8">
                {/* Stats Cards */}
                <div className="grid gap-6 md:grid-cols-3">
                    <Card className="bg-card border-muted-foreground/10 shadow-sm overflow-hidden group hover:border-primary/30 transition-all">
                        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Total Personnel</CardTitle>
                            <Users className="h-4 w-4 text-primary" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-black tracking-tighter text-foreground">{stats.total}</div>
                            <p className="text-[10px] text-muted-foreground font-bold uppercase mt-1">Registered in System</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-card border-muted-foreground/10 shadow-sm overflow-hidden group hover:border-green-500/30 transition-all">
                        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Active Sessions</CardTitle>
                            <UserCheck className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-black tracking-tighter text-foreground">{stats.active}</div>
                            <p className="text-[10px] text-green-500 font-bold uppercase mt-1">Live Accounts</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-card border-muted-foreground/10 shadow-sm overflow-hidden group hover:border-blue-500/30 transition-all">
                        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                            <CardTitle className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Staff Operations</CardTitle>
                            <ShieldAlert className="h-4 w-4 text-blue-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-3xl font-black tracking-tighter text-foreground">{stats.staff}</div>
                            <p className="text-[10px] text-blue-500 font-bold uppercase mt-1">Excluding Admin</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Action Bar */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-card p-4 rounded-2xl border border-muted-foreground/10 shadow-sm">
                    <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Search by name or email..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 h-11 bg-muted/30 border-muted-foreground/10 focus:border-primary rounded-xl font-medium"
                        />
                    </div>
                    <Button onClick={handleCreate} className="h-11 px-6 gap-2 font-bold uppercase tracking-widest text-[10px] shadow-lg shadow-primary/20">
                        <UserPlus className="h-4 w-4" />
                        Add New Member
                    </Button>
                </div>

                {/* Users Table */}
                <UserTable
                    users={filteredUsers}
                    onEdit={handleEdit}
                    onToggleStatus={handleToggleStatus}
                />

                {/* User Form Dialog */}
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogContent className="max-w-md rounded-[2rem] border-muted-foreground/10 overflow-hidden p-0">
                        <div className="p-8 space-y-6">
                            <DialogHeader>
                                <DialogTitle className="text-[14px] font-black uppercase tracking-[0.3em] text-center text-primary">
                                    {editingUser ? 'Access Credentials' : 'Member Registration'}
                                </DialogTitle>
                                <DialogDescription className="text-center text-[10px] font-bold uppercase text-muted-foreground tracking-widest">
                                    {editingUser ? `Updating access for ${editingUser.fullName}` : 'Grant system access to new personnel'}
                                </DialogDescription>
                            </DialogHeader>

                            <UserForm
                                initialData={editingUser}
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
