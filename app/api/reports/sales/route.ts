import { NextRequest, NextResponse } from "next/server"
import { db } from "@/lib/db"
import { sales, saleItems, products } from "@/lib/db/schema"
import { eq, and, gte, lte, sql, desc } from "drizzle-orm"
import { startOfDay, endOfDay, parseISO, subDays } from "date-fns"

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url)
        const startDateStr = searchParams.get("startDate")
        const endDateStr = searchParams.get("endDate")
        const group = searchParams.get("group") // 'food', 'drinks', 'all'

        let startDate = startDateStr ? startOfDay(parseISO(startDateStr)) : startOfDay(subDays(new Date(), 30))
        let endDate = endDateStr ? endOfDay(parseISO(endDateStr)) : endOfDay(new Date())

        // Define category sets
        const foodCategories = ["food", "desserts"]
        const drinkCategories = ["drinks", "lemonade", "liqueur", "whiskey", "beer", "wine", "cocktails", "coffee", "tea"]

        const whereConditions = [
            gte(sales.saleDate, startDate),
            lte(sales.saleDate, endDate)
        ]

        // Fetch all sales within period
        const allSales = await db.select({
            id: sales.id,
            totalAmount: sales.totalAmount,
            saleDate: sales.saleDate,
            subtotal: sales.subtotal,
            tax: sales.tax,
        })
            .from(sales)
            .where(and(...whereConditions))

        // Detailed items fetch for deeper analysis
        const itemWiseQuery = db.select({
            id: saleItems.id,
            productId: saleItems.productId,
            quantity: saleItems.quantity,
            unitPrice: saleItems.unitPrice,
            totalPrice: saleItems.totalPrice,
            saleDate: sales.saleDate,
            productName: products.name,
            category: products.category,
        })
            .from(saleItems)
            .innerJoin(sales, eq(saleItems.saleId, sales.id))
            .innerJoin(products, eq(saleItems.productId, products.id))
            .where(and(...whereConditions))

        // Filter by group if specified
        let filteredItems = await itemWiseQuery

        if (group === "food") {
            filteredItems = filteredItems.filter(item => foodCategories.includes(item.category as string))
        } else if (group === "drinks") {
            filteredItems = filteredItems.filter(item => drinkCategories.includes(item.category as string))
        }

        // 1. Summary Calculation
        const summary = filteredItems.reduce((acc, item) => {
            const price = Number(item.totalPrice)
            acc.totalRevenue += price
            acc.totalItemsSold += Number(item.quantity)
            return acc
        }, { totalRevenue: 0, totalItemsSold: 0, totalProfit: 0 })

        // Profit calculation would normally involve cost, assuming 40% margin as placeholder if no cost table
        summary.totalProfit = summary.totalRevenue * 0.4

        // 2. Sales by Category
        const categoryMap: Record<string, { category: string, revenue: number, sales: number }> = {}
        filteredItems.forEach(item => {
            if (!categoryMap[item.category]) {
                categoryMap[item.category] = { category: item.category as string, revenue: 0, sales: 0 }
            }
            categoryMap[item.category].revenue += Number(item.totalPrice)
            categoryMap[item.category].sales += Number(item.quantity)
        })
        const salesByCategory = Object.values(categoryMap).sort((a, b) => b.revenue - a.revenue)

        // 3. Sales Over Time (Last 30 days or period)
        const timeMap: Record<string, { date: string, revenue: number }> = {}
        filteredItems.forEach(item => {
            const dateStr = item.saleDate.toISOString().split('T')[0]
            if (!timeMap[dateStr]) {
                timeMap[dateStr] = { date: dateStr, revenue: 0 }
            }
            timeMap[dateStr].revenue += Number(item.totalPrice)
        })
        const salesOverTime = Object.values(timeMap).sort((a, b) => a.date.localeCompare(b.date))

        // 4. Top Products
        const productMap: Record<string, { name: string, quantity: number, revenue: number }> = {}
        filteredItems.forEach(item => {
            if (!productMap[item.productId]) {
                productMap[item.productId] = { name: item.productName as string, quantity: 0, revenue: 0 }
            }
            productMap[item.productId].quantity += Number(item.quantity)
            productMap[item.productId].revenue += Number(item.totalPrice)
        })
        const topProducts = Object.values(productMap)
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 10)

        return NextResponse.json({
            success: true,
            data: {
                summary,
                salesByCategory,
                salesOverTime,
                topProducts,
            }
        })

    } catch (error: any) {
        console.error("Report Error:", error)
        return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }
}
