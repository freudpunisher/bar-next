"use client"

import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { ProfileForm } from "@/components/profile/profile-form"
import { useAuth } from "@/hooks/use-auth"
import { Loader2 } from "lucide-react"

export default function ProfilePage() {
    const { user, isLoading } = useAuth()

    if (isLoading) {
        return (
            <DashboardLayout title="Profile">
                <div className="flex h-[calc(100vh-10rem)] items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </DashboardLayout>
        )
    }

    return (
        <DashboardLayout title="Profile">
            <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
                <div className="flex items-center justify-between space-y-2">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight text-foreground">My Profile</h2>
                        <p className="text-muted-foreground">
                            Manage your personal information and security settings.
                        </p>
                    </div>
                </div>

                <div className="mx-auto max-w-4xl">
                    <ProfileForm />
                </div>
            </div>
        </DashboardLayout>
    )
}
