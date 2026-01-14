import { Badge } from "@/components/ui/badge"

const bestSellers = [
  {
    rank: 1,
    name: "Corona Extra",
    category: "Beer",
    sold: 156,
    revenue: "$936.00",
    trend: "+12%",
  },
  {
    rank: 2,
    name: "Classic Burger",
    category: "Food",
    sold: 98,
    revenue: "$1,176.00",
    trend: "+8%",
  },
  {
    rank: 3,
    name: "Mojito",
    category: "Cocktails",
    sold: 87,
    revenue: "$783.00",
    trend: "+15%",
  },
  {
    rank: 4,
    name: "Buffalo Wings",
    category: "Food",
    sold: 76,
    revenue: "$684.00",
    trend: "+5%",
  },
  {
    rank: 5,
    name: "Heineken",
    category: "Beer",
    sold: 72,
    revenue: "$432.00",
    trend: "+3%",
  },
]

export function BestSellersTable() {
  return (
    <div className="space-y-4">
      {bestSellers.map((item) => (
        <div key={item.rank} className="flex items-center justify-between rounded-lg border border-border bg-card p-4">
          <div className="flex items-center gap-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
              {item.rank}
            </div>
            <div>
              <p className="font-medium text-foreground">{item.name}</p>
              <p className="text-sm text-muted-foreground">{item.category}</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Sold</p>
              <p className="font-semibold text-foreground">{item.sold}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Revenue</p>
              <p className="font-semibold text-foreground">{item.revenue}</p>
            </div>
            <Badge variant="secondary" className="text-success">
              {item.trend}
            </Badge>
          </div>
        </div>
      ))}
    </div>
  )
}
