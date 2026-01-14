import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { DollarSign, ShoppingBag, Users, TrendingUp, AlertTriangle, ArrowUp, ArrowDown } from "lucide-react"
import { SalesChart } from "@/components/sales-chart"
import { BestSellersTable } from "@/components/best-sellers-table"
import { LowStockAlerts } from "@/components/low-stock-alerts"

const stats = [
  {
    title: "Today's Sales",
    value: "$2,847.50",
    change: "+12.3%",
    trend: "up",
    icon: DollarSign,
    color: "text-chart-1",
  },
  {
    title: "Total Orders",
    value: "145",
    change: "+8.2%",
    trend: "up",
    icon: ShoppingBag,
    color: "text-chart-2",
  },
  {
    title: "Active Tables",
    value: "12/24",
    change: "-4.1%",
    trend: "down",
    icon: Users,
    color: "text-chart-3",
  },
  {
    title: "Avg Order Value",
    value: "$19.64",
    change: "+5.7%",
    trend: "up",
    icon: TrendingUp,
    color: "text-chart-4",
  },
]

export default function DashboardPage() {
  return (
    <DashboardLayout
      title="Dashboard"
      subtitle="Welcome back! Here's what's happening today."
    >
      <div className="space-y-6">
        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon
            const TrendIcon = stat.trend === "up" ? ArrowUp : ArrowDown
            return (
              <Card key={stat.title} className="bg-card">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                  <div className="mt-1 flex items-center gap-1 text-xs">
                    <TrendIcon className={`h-3 w-3 ${stat.trend === "up" ? "text-success" : "text-destructive"}`} />
                    <span className={stat.trend === "up" ? "text-success" : "text-destructive"}>{stat.change}</span>
                    <span className="text-muted-foreground">from yesterday</span>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Charts Row */}
        <div className="grid gap-4 lg:grid-cols-7">
          <Card className="bg-card lg:col-span-4">
            <CardHeader>
              <CardTitle className="text-foreground">Sales Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <SalesChart />
            </CardContent>
          </Card>

          <Card className="bg-card lg:col-span-3">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-foreground">Low Stock Alerts</CardTitle>
              <Badge variant="destructive" className="gap-1">
                <AlertTriangle className="h-3 w-3" />5 Items
              </Badge>
            </CardHeader>
            <CardContent>
              <LowStockAlerts />
            </CardContent>
          </Card>
        </div>

        {/* Best Sellers */}
        <Card className="bg-card">
          <CardHeader>
            <CardTitle className="text-foreground">Best Selling Items</CardTitle>
          </CardHeader>
          <CardContent>
            <BestSellersTable />
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
