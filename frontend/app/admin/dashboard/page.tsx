"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { AdminLayout } from "@/components/layout/admin-layout"
import { useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"

export default function AdminDashboard() {
  const { isAuthenticated, user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "admin") {
      router.push("/")
    }
  }, [isAuthenticated, user, router])

  if (!isAuthenticated) return null

  const reportsData = [
    { name: "Mon", reports: 12, resolved: 8 },
    { name: "Tue", reports: 19, resolved: 15 },
    { name: "Wed", reports: 15, resolved: 12 },
    { name: "Thu", reports: 25, resolved: 18 },
    { name: "Fri", reports: 22, resolved: 20 },
    { name: "Sat", reports: 18, resolved: 14 },
    { name: "Sun", reports: 21, resolved: 19 },
  ]

  const diseaseData = [
    { name: "Foot & Mouth", value: 35 },
    { name: "Mastitis", value: 25 },
    { name: "Pneumonia", value: 20 },
    { name: "Diarrhea", value: 12 },
    { name: "Other", value: 8 },
  ]

  const colors = ["#1f6feb", "#ff6b35", "#ffa500", "#2ecc71", "#95a5a6"]

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        <div>
          <h2 className="text-2xl font-bold mb-1">Dashboard</h2>
          <p className="text-muted-foreground">System overview and disease reporting metrics</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <KPICard title="Total Reports" value="342" change="+12%" />
          <KPICard title="Active Users" value="128" change="+8%" />
          <KPICard title="Resolved" value="289" change="+15%" />
          <KPICard title="Pending" value="53" change="-5%" />
          <KPICard title="Regions" value="24" change="+2%" />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Reports Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Weekly Reports Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={reportsData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="reports" stroke="#1f6feb" strokeWidth={2} />
                  <Line type="monotone" dataKey="resolved" stroke="#2ecc71" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Disease Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Disease Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={diseaseData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => `${entry.name}: ${entry.value}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {diseaseData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Reports Summary */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Reports Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                {
                  id: "#1001",
                  disease: "Foot & Mouth",
                  location: "Nairobi Region",
                  status: "Resolved",
                  time: "2 hours ago",
                },
                {
                  id: "#1000",
                  disease: "Mastitis",
                  location: "Kiambu County",
                  status: "In Review",
                  time: "4 hours ago",
                },
                { id: "#999", disease: "Pneumonia", location: "Nakuru District", status: "Pending", time: "1 day ago" },
              ].map((report) => (
                <div key={report.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">
                      {report.id} - {report.disease}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {report.location} • {report.time}
                    </p>
                  </div>
                  <span
                    className={`text-xs px-2 py-1 rounded font-medium ${
                      report.status === "Resolved"
                        ? "bg-green-100 text-green-700"
                        : report.status === "In Review"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {report.status}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}

function KPICard({ title, value, change }: { title: string; value: string; change: string }) {
  const isPositive = change.startsWith("+")
  return (
    <div className="bg-card rounded-lg border border-border p-4">
      <p className="text-xs text-muted-foreground mb-2">{title}</p>
      <p className="text-2xl font-bold mb-2">{value}</p>
      <p className={`text-xs font-medium ${isPositive ? "text-green-600" : "text-red-600"}`}>{change}</p>
    </div>
  )
}
