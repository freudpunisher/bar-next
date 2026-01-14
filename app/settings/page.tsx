"use client"

import { useState } from "react"
import { AppSidebar } from "@/components/app-sidebar"
import { AppHeader } from "@/components/app-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Save, Trash2, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

const users = [
  { name: "John Doe", email: "john@barflow.com", role: "Manager", status: "active" },
  { name: "Jane Smith", email: "jane@barflow.com", role: "Cashier", status: "active" },
  { name: "Mike Johnson", email: "mike@barflow.com", role: "Cashier", status: "active" },
]

const paymentMethods = [
  { name: "Cash", enabled: true },
  { name: "Credit Card", enabled: true },
  { name: "Debit Card", enabled: true },
  { name: "Mobile Money", enabled: true },
  { name: "Bank Transfer", enabled: false },
]

export default function SettingsPage() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)

  return (
    <div className="flex min-h-screen">
      <AppSidebar isCollapsed={isSidebarCollapsed} onToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)} />
      <div className={cn("flex-1 transition-all duration-300", isSidebarCollapsed ? "pl-16" : "pl-64")}>
        <AppHeader title="Settings" subtitle="Manage your business configuration" />
        <main className="space-y-4 p-6">
          <Tabs defaultValue="business" className="space-y-4">
            <TabsList className="bg-card">
              <TabsTrigger value="business">Business</TabsTrigger>
              <TabsTrigger value="users">Users & Roles</TabsTrigger>
              <TabsTrigger value="payments">Payment Methods</TabsTrigger>
              <TabsTrigger value="tax">Tax & Pricing</TabsTrigger>
            </TabsList>

            <TabsContent value="business" className="space-y-4">
              <Card className="bg-card">
                <CardHeader>
                  <CardTitle className="text-foreground">Business Information</CardTitle>
                  <CardDescription>Update your business details and contact information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="businessName" className="text-foreground">
                        Business Name
                      </Label>
                      <Input
                        id="businessName"
                        defaultValue="BarFlow Restaurant"
                        className="bg-background text-foreground"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="businessEmail" className="text-foreground">
                        Email
                      </Label>
                      <Input
                        id="businessEmail"
                        type="email"
                        defaultValue="contact@barflow.com"
                        className="bg-background text-foreground"
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-foreground">
                        Phone
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        defaultValue="+1 234 567 8900"
                        className="bg-background text-foreground"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="website" className="text-foreground">
                        Website
                      </Label>
                      <Input id="website" defaultValue="www.barflow.com" className="bg-background text-foreground" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address" className="text-foreground">
                      Address
                    </Label>
                    <Input
                      id="address"
                      defaultValue="123 Main Street, Downtown, NY 10001"
                      className="bg-background text-foreground"
                    />
                  </div>

                  <Button className="gap-2">
                    <Save className="h-4 w-4" />
                    Save Changes
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-card">
                <CardHeader>
                  <CardTitle className="text-foreground">Operating Hours</CardTitle>
                  <CardDescription>Set your business hours</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <Label className="text-foreground">Weekdays</Label>
                      <Input defaultValue="10:00 AM - 11:00 PM" className="bg-background text-foreground" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-foreground">Saturday</Label>
                      <Input defaultValue="11:00 AM - 12:00 AM" className="bg-background text-foreground" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-foreground">Sunday</Label>
                      <Input defaultValue="11:00 AM - 10:00 PM" className="bg-background text-foreground" />
                    </div>
                  </div>
                  <Button className="gap-2">
                    <Save className="h-4 w-4" />
                    Save Hours
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="users" className="space-y-4">
              <Card className="bg-card">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-foreground">Team Members</CardTitle>
                    <CardDescription>Manage users and their permissions</CardDescription>
                  </div>
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add User
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-border">
                          <th className="p-3 text-left text-sm font-semibold text-foreground">Name</th>
                          <th className="p-3 text-left text-sm font-semibold text-foreground">Email</th>
                          <th className="p-3 text-left text-sm font-semibold text-foreground">Role</th>
                          <th className="p-3 text-left text-sm font-semibold text-foreground">Status</th>
                          <th className="p-3 text-left text-sm font-semibold text-foreground">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((user, index) => (
                          <tr key={index} className="border-b border-border">
                            <td className="p-3 font-medium text-foreground">{user.name}</td>
                            <td className="p-3 text-muted-foreground">{user.email}</td>
                            <td className="p-3">
                              <Badge variant="secondary">{user.role}</Badge>
                            </td>
                            <td className="p-3">
                              <Badge variant="secondary" className="bg-success/20 text-success">
                                {user.status}
                              </Badge>
                            </td>
                            <td className="p-3">
                              <div className="flex gap-2">
                                <Button variant="ghost" size="sm">
                                  Edit
                                </Button>
                                <Button variant="ghost" size="sm" className="text-destructive">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="payments" className="space-y-4">
              <Card className="bg-card">
                <CardHeader>
                  <CardTitle className="text-foreground">Payment Methods</CardTitle>
                  <CardDescription>Enable or disable payment options</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {paymentMethods.map((method, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between rounded-lg border border-border bg-background p-4"
                    >
                      <div>
                        <p className="font-medium text-foreground">{method.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {method.enabled ? "Currently enabled" : "Currently disabled"}
                        </p>
                      </div>
                      <Switch defaultChecked={method.enabled} />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tax" className="space-y-4">
              <Card className="bg-card">
                <CardHeader>
                  <CardTitle className="text-foreground">Tax Configuration</CardTitle>
                  <CardDescription>Set tax rates and pricing rules</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="taxRate" className="text-foreground">
                        Tax Rate (%)
                      </Label>
                      <Input id="taxRate" type="number" defaultValue="10" className="bg-background text-foreground" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="taxName" className="text-foreground">
                        Tax Name
                      </Label>
                      <Input id="taxName" defaultValue="VAT" className="bg-background text-foreground" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="taxNumber" className="text-foreground">
                      Tax Registration Number
                    </Label>
                    <Input id="taxNumber" defaultValue="TX-123456789" className="bg-background text-foreground" />
                  </div>

                  <div className="flex items-center gap-2">
                    <Switch defaultChecked />
                    <Label className="text-foreground">Include tax in product prices</Label>
                  </div>

                  <Button className="gap-2">
                    <Save className="h-4 w-4" />
                    Save Tax Settings
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-card">
                <CardHeader>
                  <CardTitle className="text-foreground">Discounts</CardTitle>
                  <CardDescription>Manage discount codes and promotions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">No active discounts</p>
                    <Button variant="outline" className="gap-2 bg-transparent">
                      <Plus className="h-4 w-4" />
                      Create Discount
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}
