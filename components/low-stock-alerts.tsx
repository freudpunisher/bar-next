import { AlertTriangle } from "lucide-react"
import { Badge } from "@/components/ui/badge"

const lowStockItems = [
  { name: "Jack Daniels", current: 3, min: 10, unit: "bottles" },
  { name: "Lime Juice", current: 2, min: 5, unit: "liters" },
  { name: "Burger Buns", current: 15, min: 50, unit: "pcs" },
  { name: "Coca Cola", current: 8, min: 24, unit: "bottles" },
  { name: "Chicken Wings", current: 2, min: 10, unit: "kg" },
]

export function LowStockAlerts() {
  return (
    <div className="space-y-3">
      {lowStockItems.map((item, index) => (
        <div
          key={index}
          className="flex items-start gap-3 rounded-lg border border-destructive/20 bg-destructive/5 p-3"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 text-destructive" />
          <div className="flex-1">
            <p className="font-medium text-foreground">{item.name}</p>
            <p className="text-sm text-muted-foreground">
              Stock: {item.current} {item.unit} (Min: {item.min})
            </p>
          </div>
          <Badge variant="destructive" className="text-xs">
            Critical
          </Badge>
        </div>
      ))}
    </div>
  )
}
