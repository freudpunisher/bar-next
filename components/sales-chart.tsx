"use client"

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"

const chartData = [
  { time: "9AM", sales: 420, orders: 12 },
  { time: "10AM", sales: 680, orders: 18 },
  { time: "11AM", sales: 890, orders: 24 },
  { time: "12PM", sales: 1240, orders: 35 },
  { time: "1PM", sales: 1560, orders: 42 },
  { time: "2PM", sales: 1320, orders: 38 },
  { time: "3PM", sales: 980, orders: 28 },
  { time: "4PM", sales: 1100, orders: 31 },
  { time: "5PM", sales: 1450, orders: 39 },
  { time: "6PM", sales: 1820, orders: 48 },
  { time: "7PM", sales: 2100, orders: 55 },
  { time: "8PM", sales: 2380, orders: 62 },
]

const chartConfig = {
  time: {
    label: "Time",
  },
  sales: {
    label: "Sales",
    color: "hsl(var(--chart-1))",
  },
  orders: {
    label: "Orders",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig

export function SalesChart() {
  return (
    <ChartContainer config={chartConfig} className="h-[300px] w-full">
      <AreaChart data={chartData}>
        <defs>
          <linearGradient id="fillSales" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
            <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={12} />
        <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Area type="monotone" dataKey="sales" stroke="hsl(var(--chart-1))" strokeWidth={2} fill="url(#fillSales)" />
      </AreaChart>
    </ChartContainer>
  )
}
