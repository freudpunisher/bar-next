"use client"

import React, { useState } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, ArrowRight, Calendar, Filter, ArrowUpRight, ArrowDownLeft, Boxes, History, Trash2 } from "lucide-react"
import { formatCurrency, cn } from "@/lib/utils"
import { useStockMovements } from "@/hooks/use-stock-movements"
import { format } from "date-fns"

export default function StockMovementsPage() {
    const [page, setPage] = useState(1)
    const [limit] = useState(10)
    const [typeFilter, setTypeFilter] = useState("all")
    // For now, date filtering can be simple text or future date picker integration.
    // Keeping it simple with just type filter first.

    const { movements, meta, isLoading } = useStockMovements({
        page,
        limit,
        type: typeFilter !== "all" ? typeFilter : undefined,
    })

    // Calculate simple client-side stats for the view
    const totalIn = movements.filter(m => m.movementType === 'purchase' || m.movementType === 'adjustment').length
    const totalOut = movements.filter(m => m.movementType === 'sale' || m.movementType === 'waste').length

    const getMovementColor = (type: string) => {
        switch (type) {
            case 'purchase': return 'text-success bg-success/10 border-success/20'
            case 'sale': return 'text-primary bg-primary/10 border-primary/20'
            case 'adjustment': return 'text-warning bg-warning/10 border-warning/20'
            case 'waste': return 'text-destructive bg-destructive/10 border-destructive/20'
            default: return 'text-muted-foreground bg-muted border-muted-foreground/20'
        }
    }

    const getMovementIcon = (type: string) => {
        switch (type) {
            case 'purchase': return <ArrowDownLeft className="h-3 w-3 mr-1" />
            case 'sale': return <ArrowUpRight className="h-3 w-3 mr-1" />
            case 'adjustment': return <Boxes className="h-3 w-3 mr-1" />
            case 'waste': return <Trash2 className="h-3 w-3 mr-1" /> // Need to import Trash2
            default: return <History className="h-3 w-3 mr-1" />
        }
    }

    return (
        <DashboardLayout title="Stock Movements" subtitle="Complete inventory audit trail">
            <div className="space-y-6">
                {/* Stats Section */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card className="bg-card border-muted-foreground/10 shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Total Movements</CardTitle>
                            <History className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{meta?.total || 0}</div>
                            <p className="text-xs text-muted-foreground">Recorded events</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-card border-muted-foreground/10 shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Stock In Events</CardTitle>
                            <ArrowDownLeft className="h-4 w-4 text-success" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-success">{totalIn}</div>
                            <p className="text-xs text-muted-foreground">Purchases & Adjustments</p>
                        </CardContent>
                    </Card>
                    <Card className="bg-card border-muted-foreground/10 shadow-sm">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Stock Out Events</CardTitle>
                            <ArrowUpRight className="h-4 w-4 text-primary" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-primary">{totalOut}</div>
                            <p className="text-xs text-muted-foreground">Sales & Waste</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters & Table */}
                <Card className="bg-card border-muted-foreground/10 shadow-sm">
                    <CardHeader className="p-4 lg:p-6 border-b border-muted">
                        <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
                            <div className="flex items-center gap-2">
                                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                                    <Boxes className="h-4 w-4" />
                                </div>
                                <h3 className="font-bold text-lg">Inventory Log</h3>
                            </div>
                            <div className="flex items-center gap-2 w-full md:w-auto">
                                <Select value={typeFilter} onValueChange={setTypeFilter}>
                                    <SelectTrigger className="w-[150px] bg-background">
                                        <SelectValue placeholder="Filter Type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Types</SelectItem>
                                        <SelectItem value="sale">Sales</SelectItem>
                                        <SelectItem value="purchase">Purchases</SelectItem>
                                        <SelectItem value="adjustment">Adjustments</SelectItem>
                                        <SelectItem value="waste">Waste</SelectItem>
                                    </SelectContent>
                                </Select>
                                <Button variant="outline" className="gap-2 text-muted-foreground">
                                    <Calendar className="h-4 w-4" />
                                    <span className="hidden lg:inline">Date Range</span>
                                </Button>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-muted/20">
                                    <TableRow>
                                        <TableHead className="w-[180px]">Date & Time</TableHead>
                                        <TableHead>Product</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead className="text-right">Quantity</TableHead>
                                        <TableHead>Reference</TableHead>
                                        <TableHead>User</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {isLoading ? (
                                        <TableRow>
                                            <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                                Loading movements...
                                            </TableCell>
                                        </TableRow>
                                    ) : movements.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                                                No movements found matching criteria.
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        movements.map((movement) => (
                                            <TableRow key={movement.id} className="group hover:bg-muted/30 transition-colors">
                                                <TableCell className="font-medium text-muted-foreground text-xs">
                                                    {format(new Date(movement.movementDate), "PPP p")}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex flex-col">
                                                        <span className="font-bold text-sm text-foreground">{movement.product?.name}</span>
                                                        <span className="text-[10px] text-muted-foreground uppercase">{movement.product?.category}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className={cn("capitalize font-bold border", getMovementColor(movement.movementType))}>
                                                        {movement.movementType}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right font-black tabular-nums">
                                                    {Math.abs(Number(movement.quantity))}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex flex-col">
                                                        <span className="text-xs font-medium text-foreground">{movement.notes || "-"}</span>
                                                        <span className="text-[10px] text-muted-foreground">Ref: {movement.referenceId ? "Linked" : "Manual"}</span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <span className="text-xs text-muted-foreground">{movement.user?.fullName || "System"}</span>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>

                        {/* Pagination */}
                        <div className="p-4 border-t border-muted flex items-center justify-between">
                            <div className="text-xs text-muted-foreground">
                                Page {meta?.page || 1} of {meta?.totalPages || 1}
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="icon"
                                    disabled={page <= 1}
                                    onClick={() => setPage(p => p - 1)}
                                    className="h-8 w-8"
                                >
                                    <ArrowLeft className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    disabled={page >= (meta?.totalPages || 1)}
                                    onClick={() => setPage(p => p + 1)}
                                    className="h-8 w-8"
                                >
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    )
}
