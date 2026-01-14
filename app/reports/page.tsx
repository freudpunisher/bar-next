"use client"

import React, { useState, useMemo, useRef } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { AppHeader } from "@/components/app-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Download, TrendingUp, TrendingDown, DollarSign, Package, Printer, Calendar as CalendarIcon, Loader2 } from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Line, LineChart, ResponsiveContainer } from "recharts"
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { cn, formatCurrency } from "@/lib/utils"
import { useReports } from "@/hooks/use-reports"
import { subDays, format, startOfMonth, startOfWeek } from "date-fns"
import { useReactToPrint } from "react-to-print"
import { PrintableReport } from "@/components/reports/printable-report"

const chartConfig = {
  revenue: {
    label: "Chiffre d'Affaire",
    color: "hsl(var(--chart-1))",
  },
  sales: {
    label: "Ventes",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig

export default function ReportsPage() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [period, setPeriod] = useState("month")
  const [activeTab, setActiveTab] = useState("all") // 'all', 'food', 'drinks'

  const dateRange = useMemo(() => {
    const end = new Date()
    let start = subDays(end, 30)

    if (period === "week") start = startOfWeek(end)
    if (period === "month") start = startOfMonth(end)
    if (period === "quarter") start = subDays(end, 90)
    if (period === "year") start = subDays(end, 365)

    return {
      startDate: format(start, "yyyy-MM-dd"),
      endDate: format(end, "yyyy-MM-dd")
    }
  }, [period])

  const { report, isLoading } = useReports({
    ...dateRange,
    group: activeTab === "all" ? undefined : activeTab
  })

  const printRef = useRef<HTMLDivElement>(null)
  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Rapport_Ventes_${activeTab}_${format(new Date(), "yyyy-MM-dd")}`
  })

  return (
    <div className="flex min-h-screen">
      <AppSidebar isCollapsed={isSidebarCollapsed} onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)} />
      <div className={cn("flex-1 transition-all duration-300", isSidebarCollapsed ? "pl-16" : "pl-64")}>
        <AppHeader title="Professional Reports" subtitle="View in-depth business analytics and generate audits" />

        <main className="space-y-6 p-6">
          {/* Controls Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card p-4 rounded-3xl border border-muted-foreground/10 shadow-sm">
            <div className="flex flex-wrap items-center gap-3">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-auto">
                <TabsList className="bg-muted/50 p-1 rounded-xl h-10">
                  <TabsTrigger value="all" className="rounded-lg px-4 font-bold uppercase text-[10px] tracking-widest">Global</TabsTrigger>
                  <TabsTrigger value="food" className="rounded-lg px-4 font-bold uppercase text-[10px] tracking-widest">Plats / Aliments</TabsTrigger>
                  <TabsTrigger value="drinks" className="rounded-lg px-4 font-bold uppercase text-[10px] tracking-widest">Boissons / Bar</TabsTrigger>
                </TabsList>
              </Tabs>

              <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger className="w-[180px] bg-background border-muted-foreground/10 rounded-xl h-10 font-bold text-xs uppercase tracking-widest">
                  <CalendarIcon className="mr-2 h-4 w-4 opacity-50" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week" className="text-xs uppercase font-bold tracking-widest">Cette Semaine</SelectItem>
                  <SelectItem value="month" className="text-xs uppercase font-bold tracking-widest">Ce Mois-ci</SelectItem>
                  <SelectItem value="quarter" className="text-xs uppercase font-bold tracking-widest">Dernier Trimestre</SelectItem>
                  <SelectItem value="year" className="text-xs uppercase font-bold tracking-widest">Cette Année</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                className="gap-2 bg-transparent border-muted-foreground/10 rounded-xl h-10 font-bold text-xs uppercase tracking-widest hover:border-primary transition-all"
                onClick={() => handlePrint()}
                disabled={isLoading || !report}
              >
                <Printer className="h-4 w-4" />
                Imprimer Rapport Audit
              </Button>
            </div>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-[500px] gap-4">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="font-black text-[12px] uppercase tracking-[0.3em] text-muted-foreground animate-pulse">Chargement des données analytiques...</p>
            </div>
          ) : report ? (
            <div className="space-y-6">
              {/* Summary Metrics */}
              <div className="grid gap-4 md:grid-cols-4">
                <Card className="bg-card border-muted-foreground/10 shadow-sm overflow-hidden group hover:border-primary/50 transition-all rounded-3xl">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Chiffre d'Affaire</CardTitle>
                    <div className="p-2 bg-primary/10 rounded-xl group-hover:bg-primary/20 transition-colors">
                      <DollarSign className="h-5 w-5 text-primary" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-black text-foreground tabular-nums tracking-tighter">{formatCurrency(report.summary.totalRevenue)}</div>
                    <div className="flex items-center gap-1 text-[10px] mt-2 font-bold text-success uppercase tracking-widest">
                      <TrendingUp className="h-3 w-3" />
                      <span>Performance Positive</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card border-muted-foreground/10 shadow-sm overflow-hidden group hover:border-success/50 transition-all rounded-3xl">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Profit Estimé</CardTitle>
                    <div className="p-2 bg-success/10 rounded-xl group-hover:bg-success/20 transition-colors">
                      <TrendingUp className="h-5 w-5 text-success" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-black text-foreground tabular-nums tracking-tighter">{formatCurrency(report.summary.totalProfit)}</div>
                    <div className="flex items-center gap-1 text-[10px] mt-2 font-bold text-success uppercase tracking-widest">
                      <span className="opacity-60 text-muted-foreground">Marge ~40.0%</span>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-card border-muted-foreground/10 shadow-sm overflow-hidden group hover:border-chart-4/50 transition-all rounded-3xl">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Unités Vendues</CardTitle>
                    <div className="p-2 bg-chart-4/10 rounded-xl group-hover:bg-chart-4/20 transition-colors">
                      <Package className="h-5 w-5 text-chart-4" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-black text-foreground tabular-nums tracking-tighter">{report.summary.totalItemsSold}</div>
                    <p className="text-[10px] mt-2 font-bold text-muted-foreground uppercase tracking-widest">Articles traités en POS</p>
                  </CardContent>
                </Card>

                <Card className="bg-card border-muted-foreground/10 shadow-sm overflow-hidden group hover:border-chart-2/50 transition-all rounded-3xl">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">Panier Moyen</CardTitle>
                    <div className="p-2 bg-chart-2/10 rounded-xl group-hover:bg-chart-2/20 transition-colors">
                      <TrendingUp className="h-5 w-5 text-chart-2" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-black text-foreground tabular-nums tracking-tighter">
                      {formatCurrency(report.summary.totalRevenue / (report.summary.totalItemsSold || 1))}
                    </div>
                    <p className="text-[10px] mt-2 font-bold text-muted-foreground uppercase tracking-widest">Par produit</p>
                  </CardContent>
                </Card>
              </div>

              {/* Charts Display */}
              <div className="grid gap-6 lg:grid-cols-2">
                <Card className="bg-card border-muted-foreground/10 shadow-sm rounded-3xl">
                  <CardHeader>
                    <CardTitle className="text-[12px] font-black uppercase tracking-widest text-muted-foreground">Evolution Chronologique</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={chartConfig} className="h-[300px] w-full mt-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={report.salesOverTime}>
                          <CartesianGrid strokeDasharray="5 5" stroke="hsl(var(--border))" vertical={false} />
                          <XAxis
                            dataKey="date"
                            stroke="hsl(var(--muted-foreground))"
                            fontSize={10}
                            tickFormatter={(v) => format(new Date(v), "dd MMM")}
                            fontFamily="Inter, sans-serif"
                            fontWeight={700}
                          />
                          <YAxis
                            stroke="hsl(var(--muted-foreground))"
                            fontSize={10}
                            fontFamily="Inter, sans-serif"
                            fontWeight={700}
                            tickFormatter={(v) => `$${v}`}
                          />
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <Line
                            type="monotone"
                            dataKey="revenue"
                            stroke="var(--color-revenue)"
                            strokeWidth={4}
                            dot={{ fill: 'var(--color-revenue)', strokeWidth: 2, r: 4 }}
                            activeDot={{ r: 6, strokeWidth: 0 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </ChartContainer>
                  </CardContent>
                </Card>

                <Card className="bg-card border-muted-foreground/10 shadow-sm rounded-3xl">
                  <CardHeader>
                    <CardTitle className="text-[12px] font-black uppercase tracking-widest text-muted-foreground">Top 10 Catégories Performance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={chartConfig} className="h-[300px] w-full mt-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={report.salesByCategory.slice(0, 10)}>
                          <CartesianGrid strokeDasharray="5 5" stroke="hsl(var(--border))" vertical={false} />
                          <XAxis
                            dataKey="category"
                            stroke="hsl(var(--muted-foreground))"
                            fontSize={10}
                            fontFamily="Inter, sans-serif"
                            fontWeight={700}
                            tickFormatter={(v) => v.toUpperCase()}
                          />
                          <YAxis
                            stroke="hsl(var(--muted-foreground))"
                            fontSize={10}
                            fontFamily="Inter, sans-serif"
                            fontWeight={700}
                            tickFormatter={(v) => `$${v}`}
                          />
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </ChartContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Top Products Table */}
              <Card className="bg-card border-muted-foreground/10 shadow-sm rounded-3xl overflow-hidden">
                <CardHeader>
                  <CardTitle className="text-[12px] font-black uppercase tracking-widest text-muted-foreground">Palmarès des Produits</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-muted/30 border-b border-border">
                          <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Nom du Produit</th>
                          <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground text-right">Unités Vendues</th>
                          <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground text-right">Revenu Généré</th>
                          <th className="p-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground text-right">Contribution %</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/50">
                        {report.topProducts.map((product: any, index: number) => (
                          <tr key={index} className="hover:bg-muted/20 transition-colors group">
                            <td className="p-6 font-bold text-foreground text-sm uppercase tracking-wider">{product.name}</td>
                            <td className="p-6 text-right font-black text-foreground/80">{product.quantity}</td>
                            <td className="p-6 text-right font-black text-primary tabular-nums tracking-tighter">{formatCurrency(product.revenue)}</td>
                            <td className="p-6 text-right">
                              <span className="bg-primary/5 text-primary text-[10px] font-black px-3 py-1.5 rounded-full border border-primary/10">
                                {((product.revenue / report.summary.totalRevenue) * 100).toFixed(1)}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              {/* Hidden Component for ReactToPrint */}
              <div style={{ display: "none" }}>
                <PrintableReport
                  ref={printRef}
                  data={report}
                  title={`Audit Sales: ${activeTab === 'all' ? 'GLOBAL' : activeTab.toUpperCase()}`}
                  filters={dateRange}
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-[400px] text-muted-foreground bg-card rounded-3xl border border-dashed border-muted-foreground/20">
              <Package className="w-12 h-12 opacity-10 mb-4" />
              <p className="font-bold">Aucune donnée trouvée</p>
              <p className="text-xs uppercase tracking-widest mt-2">Ajustez les filtres de période ou la catégorie</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
