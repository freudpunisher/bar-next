"use client"

import { useState } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { AppHeader } from "@/components/app-header"
import { cn } from "@/lib/utils"

interface DashboardLayoutProps {
    children: React.ReactNode
    title: string
    subtitle?: string
}

export function DashboardLayout({ children, title, subtitle }: DashboardLayoutProps) {
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)

    return (
        <div className="flex min-h-screen">
            <AppSidebar
                isCollapsed={isSidebarCollapsed}
                onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            />
            <div className={cn("flex-1 transition-all duration-300", isSidebarCollapsed ? "pl-16" : "pl-64")}>
                <AppHeader title={title} subtitle={subtitle} />
                <main className="p-6">
                    {children}
                </main>
            </div>
        </div>
    )
}
