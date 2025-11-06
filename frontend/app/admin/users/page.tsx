"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { AdminLayout } from "@/components/layout/admin-layout"
import { useState, useEffect } from "react"
import { getDiseaseReports } from "@/lib/data-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Users, Search, Mail, Activity } from "lucide-react"

// Mock user data - in production this would come from a backend
const MOCK_USERS = [
  {
    id: "demo-user",
    name: "John Mwangi",
    email: "john.mwangi@farm.ke",
    region: "Nairobi",
    status: "active",
    joinDate: "2024-08-15",
  },
  {
    id: "user-2",
    name: "Grace Kipchoge",
    email: "grace.k@livestock.ke",
    region: "Rift Valley",
    status: "active",
    joinDate: "2024-09-01",
  },
  {
    id: "user-3",
    name: "Samuel Kiplagat",
    email: "skiplagat@farm.ke",
    region: "Western",
    status: "inactive",
    joinDate: "2024-07-20",
  },
  {
    id: "user-4",
    name: "Maria Santos",
    email: "msantos@vet.org",
    region: "Coastal",
    status: "active",
    joinDate: "2024-09-10",
  },
  {
    id: "user-5",
    name: "Peter Njoroge",
    email: "pnjoroge@agri.ke",
    region: "Central",
    status: "active",
    joinDate: "2024-10-05",
  },
]

export default function AdminUsersPage() {
  const { isAuthenticated, user } = useAuth()
  const router = useRouter()
  const [users, setUsers] = useState<any[]>(MOCK_USERS)
  const [searchTerm, setSearchTerm] = useState("")
  const [filteredUsers, setFilteredUsers] = useState<any[]>(MOCK_USERS)

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "admin") {
      router.push("/")
    }
  }, [isAuthenticated, user, router])

  useEffect(() => {
    const filtered = users.filter(
      (u) =>
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.region.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    setFilteredUsers(filtered)
  }, [searchTerm, users])

  if (!isAuthenticated) return null

  const activeUsers = users.filter((u) => u.status === "active").length
  const totalReports = getDiseaseReports().length
  const avgReportsPerUser = users.length > 0 ? (totalReports / users.length).toFixed(1) : "0"

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        <div>
          <h2 className="text-2xl font-bold mb-1">User Management</h2>
          <p className="text-muted-foreground">Manage farmer and veterinarian accounts</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Users</p>
                  <p className="text-3xl font-bold">{users.length}</p>
                </div>
                <Users className="w-8 h-8 text-primary opacity-20" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Active Users</p>
                  <p className="text-3xl font-bold">{activeUsers}</p>
                </div>
                <Activity className="w-8 h-8 text-green-600 opacity-20" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Avg Reports/User</p>
                <p className="text-3xl font-bold">{avgReportsPerUser}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Users Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Users Directory</CardTitle>
              <div className="relative w-64">
                <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                <Input
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 bg-background"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Name</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Email</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Region</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Joined</th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                      <td className="py-3 px-4 font-medium">{u.name}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1">
                          <Mail className="w-3 h-3 text-muted-foreground" />
                          <span className="text-xs">{u.email}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">{u.region}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-xs px-2 py-1 rounded font-medium ${
                            u.status === "active" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-muted-foreground">
                        {new Date(u.joinDate).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
