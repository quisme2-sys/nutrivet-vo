"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { AdminLayout } from "@/components/layout/admin-layout"
import { useEffect } from "react"
import { getDiseaseReports } from "@/lib/data-store"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  BarChart,
  Bar,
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

export default function AdminAnalyticsPage() {
  const { isAuthenticated, user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "admin") {
      router.push("/")
    }
  }, [isAuthenticated, user, router])

  if (!isAuthenticated) return null

  const allReports = getDiseaseReports()

  // Data for charts
  const dailyData = [
    { date: "Mon", reports: 8, resolved: 5 },
    { date: "Tue", reports: 12, resolved: 10 },
    { date: "Wed", reports: 10, resolved: 8 },
    { date: "Thu", reports: 15, resolved: 12 },
    { date: "Fri", reports: 18, resolved: 15 },
    { date: "Sat", reports: 14, resolved: 12 },
    { date: "Sun", reports: 13, resolved: 11 },
  ]

  const diseaseData = Object.entries(
    allReports.reduce((acc: any, report: any) => {
      acc[report.disease] = (acc[report.disease] || 0) + 1
      return acc
    }, {}),
  ).map(([name, value]) => ({ name, value }))

  const severityData = [
    { name: "Low", value: allReports.filter((r) => r.severity === "low").length },
    { name: "Medium", value: allReports.filter((r) => r.severity === "medium").length },
    { name: "High", value: allReports.filter((r) => r.severity === "high").length },
  ]

  const statusData = [
    { name: "Pending", value: allReports.filter((r) => r.status === "pending").length },
    { name: "In Review", value: allReports.filter((r) => r.status === "in-review").length },
    { name: "Resolved", value: allReports.filter((r) => r.status === "resolved").length },
  ]

  const DISEASE_COLORS = ["#1f6feb", "#ff6b35", "#ffa500", "#2ecc71", "#9b59b6"]
  const SEVERITY_COLORS = ["#2ecc71", "#f39c12", "#e74c3c"]
  const STATUS_COLORS = ["#f39c12", "#3498db", "#2ecc71"]

  const totalReports = allReports.length
  const resolvedReports = allReports.filter((r) => r.status === "resolved").length
  const highSeverity = allReports.filter((r) => r.severity === "high").length
  const resolutionRate = totalReports > 0 ? ((resolvedReports / totalReports) * 100).toFixed(1) : "0"

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        <div>
          <h2 className="text-2xl font-bold mb-1">Analytics & Insights</h2>
          <p className="text-muted-foreground">Disease outbreak trends and statistics</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <AnalyticsCard title="Total Reports" value={totalReports.toString()} />
          <AnalyticsCard title="Resolved" value={resolvedReports.toString()} />
          <AnalyticsCard title="Resolution Rate" value={`${resolutionRate}%`} />
          <AnalyticsCard title="High Severity" value={highSeverity.toString()} />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Daily Reports Trend */}
          <Card>
            <CardHeader>
              <CardTitle>Weekly Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={dailyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="date" />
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
                <BarChart data={diseaseData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#1f6feb" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Severity Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Severity Levels</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={severityData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {severityData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={SEVERITY_COLORS[index % SEVERITY_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Report Status */}
          <Card>
            <CardHeader>
              <CardTitle>Report Status</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={STATUS_COLORS[index % STATUS_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Top Diseases */}
        <Card>
          <CardHeader>
            <CardTitle>Top Diseases</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {diseaseData.slice(0, 5).map((disease, index) => (
                <div key={disease.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: DISEASE_COLORS[index % DISEASE_COLORS.length] }}
                    />
                    <span className="text-sm">{disease.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-32 bg-muted rounded-full h-2">
                      <div
                        className="h-2 rounded-full"
                        style={{
                          width: `${(disease.value / Math.max(...diseaseData.map((d) => d.value))) * 100}%`,
                          backgroundColor: DISEASE_COLORS[index % DISEASE_COLORS.length],
                        }}
                      />
                    </div>
                    <span className="text-sm font-medium w-8 text-right">{disease.value}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}

function AnalyticsCard({ title, value }: { title: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-6">
        <p className="text-sm text-muted-foreground mb-2">{title}</p>
        <p className="text-3xl font-bold">{value}</p>
      </CardContent>
    </Card>
  )
}
