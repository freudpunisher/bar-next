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
} from "lucide-react"
import { Button } from "@/components/ui/button"

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "POS", href: "/pos", icon: ShoppingCart },
  { name: "Products", href: "/products", icon: Box },
  { name: "Sales", href: "/sales", icon: Receipt },
  { name: "Inventory", href: "/inventory", icon: Package },
  { name: "Movements", href: "/inventory/movements", icon: History },
  { name: "Purchases", href: "/purchases", icon: ShoppingBag },
  { name: "Clients", href: "/clients", icon: Users },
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
        {!isCollapsed && (
          <div className="border-t border-sidebar-border p-4">
            <div className="flex items-center gap-3 rounded-lg bg-sidebar-accent/50 px-3 py-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground">
                JD
              </div>
              <div className="flex-1 text-sm">
                <p className="font-medium text-sidebar-foreground">John Doe</p>
                <p className="text-xs text-sidebar-foreground/60">Manager</p>
              </div>
            </div>
          </div>
        )}
        {isCollapsed && (
          <div className="border-t border-sidebar-border p-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sidebar-primary text-sm font-semibold text-sidebar-primary-foreground mx-auto">
              JD
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}
