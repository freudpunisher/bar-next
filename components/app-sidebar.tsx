import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  ShoppingCart,
  Receipt,
  Package,
  TrendingUp,
  Settings,
  ChevronRight,
  Store,
  ShoppingBag,
  PanelLeftClose,
  PanelLeft,
  Box,
  History,
  Users,
  Truck,
  UserCog,
  LogOut,
  User,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/hooks/use-auth"

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "POS", href: "/pos", icon: ShoppingCart },
  { name: "Products", href: "/products", icon: Box },
  { name: "Sales", href: "/sales", icon: Receipt },
  { name: "Inventory", href: "/inventory", icon: Package },
  { name: "Movements", href: "/inventory/movements", icon: History },
  { name: "Purchases", href: "/purchases", icon: ShoppingBag },
  { name: "Clients", href: "/clients", icon: Users },
  { name: "Users", href: "/users", icon: UserCog },
  { name: "Suppliers", href: "/suppliers", icon: Truck },
  { name: "Reports", href: "/reports", icon: TrendingUp },
  { name: "Settings", href: "/settings", icon: Settings },
]

interface AppSidebarProps {
  isCollapsed: boolean
  onToggle: () => void
}

export function AppSidebar({ isCollapsed, onToggle }: AppSidebarProps) {
  const pathname = usePathname()
  const { user, logout } = useAuth()
  const initials = user?.fullName?.split(' ').map(n => n[0]).join('').toUpperCase() || '??'

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 border-r border-sidebar-border bg-sidebar transition-all duration-300",
        isCollapsed ? "w-16" : "w-64",
      )}
    >
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-4">
          {!isCollapsed ? (
            <>
              <Store className="h-6 w-6 text-sidebar-primary" />
              <div className="flex-1">
                <h1 className="font-semibold text-sidebar-foreground">BarFlow</h1>
                <p className="text-xs text-sidebar-foreground/60">Management System</p>
              </div>
              <Button variant="ghost" size="icon" onClick={onToggle} className="h-8 w-8">
                <PanelLeftClose className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <Button variant="ghost" size="icon" onClick={onToggle} className="mx-auto h-8 w-8">
              <PanelLeft className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-2">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
                  isCollapsed && "justify-center",
                )}
                title={isCollapsed ? item.name : undefined}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {!isCollapsed && (
                  <>
                    <span>{item.name}</span>
                    {isActive && <ChevronRight className="ml-auto h-4 w-4 text-sidebar-primary" />}
                  </>
                )}
              </Link>
            )
          })}
        </nav>

        {/* User section */}
        <div className="border-t border-sidebar-border p-2">
          {!isCollapsed ? (
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-3 rounded-lg bg-sidebar-accent/50 px-3 py-2.5 mb-1">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground">
                  {initials}
                </div>
                <div className="flex-1 overflow-hidden">
                  <p className="truncate text-sm font-medium text-sidebar-foreground">{user?.fullName || 'Guest'}</p>
                  <p className="truncate text-xs text-sidebar-foreground/60 capitalize">{user?.role || 'User'}</p>
                </div>
              </div>
              <Link href="/profile">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start gap-3 px-3 h-9 text-sidebar-foreground/80 hover:text-sidebar-accent-foreground hover:bg-sidebar-accent/50"
                >
                  <User className="h-4 w-4" />
                  <span>My Profile</span>
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start gap-3 px-3 h-9 text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={() => logout()}
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </Button>
            </div>
          ) : (
            <div className="flex flex-col gap-2 items-center">
              <Link href="/profile" title="My Profile">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground">
                  {initials}
                </div>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={() => logout()}
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
