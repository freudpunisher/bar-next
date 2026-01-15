import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
    Form,
    FormControl,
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
import { User, NewUser } from '@/types';
import { useEffect } from 'react';
import { Mail, User as UserIcon, Shield, Lock } from 'lucide-react';

const userSchema = z.object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters').optional().or(z.literal('')),
    role: z.enum(['admin', 'manager', 'cashier']),
});

type UserFormValues = z.infer<typeof userSchema>;

interface UserFormProps {
    initialData?: User | null;
    onSubmit: (data: any) => void;
    onCancel: () => void;
    isSubmitting?: boolean;
}

export function UserForm({ initialData, onSubmit, onCancel, isSubmitting }: UserFormProps) {
    const form = useForm<UserFormValues>({
        resolver: zodResolver(userSchema),
        defaultValues: {
            fullName: '',
            email: '',
            password: '',
            role: 'cashier',
        },
    });

    useEffect(() => {
        if (initialData) {
            form.reset({
                fullName: initialData.fullName,
                email: initialData.email,
                role: initialData.role as any,
                password: '', // Don't populate password
            });
        }
    }, [initialData, form]);

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid gap-6">
                    <FormField
                        control={form.control}
                        name="fullName"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                    <UserIcon className="h-3 w-3" /> Full Name
                                </FormLabel>
                                <FormControl>
                                    <Input placeholder="John Doe" {...field} className="h-11 rounded-xl bg-muted/30 border-muted-foreground/10 focus:border-primary transition-all font-medium" />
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
                                <FormLabel className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                    <Mail className="h-3 w-3" /> Email Address
                                </FormLabel>
                                <FormControl>
                                    <Input type="email" placeholder="john@example.com" {...field} className="h-11 rounded-xl bg-muted/30 border-muted-foreground/10 focus:border-primary transition-all font-medium" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="role"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                    <Shield className="h-3 w-3" /> System Role
                                </FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                                    <FormControl>
                                        <SelectTrigger className="h-11 rounded-xl bg-muted/30 border-muted-foreground/10 focus:border-primary transition-all font-medium">
                                            <SelectValue placeholder="Select a role" />
                                        </SelectTrigger>
                                    </FormControl>
                                    <SelectContent className="rounded-xl border-muted-foreground/10 shadow-xl">
                                        <SelectItem value="admin">Administrator</SelectItem>
                                        <SelectItem value="manager">Manager</SelectItem>
                                        <SelectItem value="cashier">Cashier</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />

                    <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                    <Lock className="h-3 w-3" /> {initialData ? 'New Password (Optional)' : 'Password'}
                                </FormLabel>
                                <FormControl>
                                    <Input type="password" placeholder="••••••••" {...field} className="h-11 rounded-xl bg-muted/30 border-muted-foreground/10 focus:border-primary transition-all font-medium" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-muted">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={onCancel}
                        className="h-11 px-6 rounded-xl font-bold uppercase tracking-widest text-[10px]"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="h-11 px-8 rounded-xl font-bold uppercase tracking-widest text-[10px] shadow-lg shadow-primary/20"
                    >
                        {isSubmitting ? 'Syncing...' : initialData ? 'Update User' : 'Register User'}
                    </Button>
                </div>
            </form>
        </Form>
    );
}
