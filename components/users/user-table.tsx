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
import { User } from '@/types';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { MoreHorizontal, UserCog, Mail, Shield, UserX, UserCheck } from 'lucide-react';

interface UserTableProps {
    users: User[];
    onEdit: (user: User) => void;
    onToggleStatus: (user: User) => void;
}

const getRoleBadge = (role: string) => {
    switch (role) {
        case 'admin':
            return <Badge className="bg-purple-500/10 text-purple-500 border-purple-500/20 hover:bg-purple-500/20 font-bold uppercase text-[10px] tracking-widest">Administrator</Badge>;
        case 'manager':
            return <Badge className="bg-blue-500/10 text-blue-500 border-blue-500/20 hover:bg-blue-500/20 font-bold uppercase text-[10px] tracking-widest">Manager</Badge>;
        default:
            return <Badge className="bg-gray-500/10 text-gray-500 border-gray-500/20 hover:bg-gray-500/20 font-bold uppercase text-[10px] tracking-widest">Cashier</Badge>;
    }
};

export function UserTable({ users, onEdit, onToggleStatus }: UserTableProps) {
    return (
        <div className="rounded-xl border border-muted-foreground/10 bg-card shadow-sm overflow-hidden">
            <Table>
                <TableHeader className="bg-muted/30">
                    <TableRow className="hover:bg-transparent border-muted-foreground/10">
                        <TableHead className="font-bold text-muted-foreground uppercase tracking-widest text-[10px] h-12 px-6">Staff Member</TableHead>
                        <TableHead className="font-bold text-muted-foreground uppercase tracking-widest text-[10px] h-12">Role / Access</TableHead>
                        <TableHead className="font-bold text-muted-foreground uppercase tracking-widest text-[10px] h-12">Status</TableHead>
                        <TableHead className="font-bold text-muted-foreground uppercase tracking-widest text-[10px] h-12">Joined Date</TableHead>
                        <TableHead className="w-[80px] px-6 h-12"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {users.map((user) => (
                        <TableRow key={user.id} className="hover:bg-muted/20 border-muted-foreground/10 transition-colors group">
                            <TableCell className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-black text-sm border border-primary/20 shadow-inner">
                                        {user.fullName.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="font-bold text-foreground leading-tight">{user.fullName}</span>
                                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
                                            <Mail className="h-3 w-3 opacity-50" />
                                            <span>{user.email}</span>
                                        </div>
                                    </div>
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="flex items-center gap-2">
                                    <Shield className="h-3 w-3 text-muted-foreground" />
                                    {getRoleBadge(user.role)}
                                </div>
                            </TableCell>
                            <TableCell>
                                <Badge variant={user.isActive ? "default" : "secondary"} className={cn(
                                    "font-black uppercase text-[9px] tracking-widest px-2",
                                    user.isActive ? "bg-green-500/10 text-green-500 border-green-500/20 hover:bg-green-500/20" : "bg-red-500/10 text-red-500 border-red-500/20 hover:bg-red-500/20"
                                )}>
                                    {user.isActive ? 'Active' : 'Disabled'}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground text-xs font-medium">
                                {new Date(user.createdAt!).toLocaleDateString()}
                            </TableCell>
                            <TableCell className="px-6 text-right">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-[200px] rounded-xl border-muted-foreground/10">
                                        <DropdownMenuLabel className="text-[10px] uppercase tracking-widest text-muted-foreground font-black p-3">Admin Actions</DropdownMenuLabel>
                                        <DropdownMenuItem onClick={() => onEdit(user)} className="cursor-pointer gap-2 p-3 rounded-lg mx-1 my-0.5">
                                            <UserCog className="h-4 w-4 text-primary" />
                                            <span className="font-bold text-sm">Edit Credentials</span>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator className="bg-muted-foreground/10" />
                                        <DropdownMenuItem
                                            onClick={() => onToggleStatus(user)}
                                            className={cn(
                                                "cursor-pointer gap-2 p-3 rounded-lg mx-1 my-0.5",
                                                user.isActive ? "text-destructive focus:text-destructive" : "text-green-500 focus:text-green-500"
                                            )}
                                        >
                                            {user.isActive ? (
                                                <>
                                                    <UserX className="h-4 w-4" />
                                                    <span className="font-bold text-sm">Disable Account</span>
                                                </>
                                            ) : (
                                                <>
                                                    <UserCheck className="h-4 w-4" />
                                                    <span className="font-bold text-sm">Enable Account</span>
                                                </>
                                            )}
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                    {users.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                                No staff members found.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
