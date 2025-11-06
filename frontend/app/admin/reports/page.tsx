"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { AdminLayout } from "@/components/layout/admin-layout"
import { useState, useEffect } from "react"
import { getDiseaseReports } from "@/lib/data-store"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { MapPin, Filter } from "lucide-react"

export default function AdminReportsPage() {
  const { isAuthenticated, user } = useAuth()
  const router = useRouter()
  const [reports, setReports] = useState<any[]>([])
  const [filteredReports, setFilteredReports] = useState<any[]>([])
  const [filters, setFilters] = useState({
    status: "all",
    severity: "all",
    disease: "all",
    search: "",
  })

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "admin") {
      router.push("/")
    } else {
      const allReports = getDiseaseReports()
      setReports(allReports)
      setFilteredReports(allReports)
    }
  }, [isAuthenticated, user, router])

  useEffect(() => {
    let filtered = reports

    if (filters.status !== "all") {
      filtered = filtered.filter((r) => r.status === filters.status)
    }
    if (filters.severity !== "all") {
      filtered = filtered.filter((r) => r.severity === filters.severity)
    }
    if (filters.disease !== "all") {
      filtered = filtered.filter((r) => r.disease === filters.disease)
    }
    if (filters.search) {
      const searchLower = filters.search.toLowerCase()
      filtered = filtered.filter(
        (r) => r.animalName.toLowerCase().includes(searchLower) || r.disease.toLowerCase().includes(searchLower),
      )
    }

    setFilteredReports(filtered)
  }, [filters, reports])

  const statusColors = {
    pending: "bg-yellow-100 text-yellow-700",
    "in-review": "bg-blue-100 text-blue-700",
    resolved: "bg-green-100 text-green-700",
  }

  const severityColors = {
    low: "bg-green-100 text-green-700",
    medium: "bg-yellow-100 text-yellow-700",
    high: "bg-red-100 text-red-700",
  }

  const diseases = Array.from(new Set(reports.map((r) => r.disease)))

  if (!isAuthenticated) return null

  return (
    <AdminLayout>
      <div className="p-6 space-y-6">
        <div>
          <h2 className="text-2xl font-bold mb-1">Disease Reports</h2>
          <p className="text-muted-foreground">Manage and track all submitted disease reports</p>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col gap-4">
              <div className="flex gap-2 items-center">
                <Filter className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-medium">Filters:</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <Input
                  placeholder="Search animal or disease..."
                  value={filters.search}
                  onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                  className="bg-background"
                />

                <select
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  className="px-3 py-2 border border-border rounded-lg bg-background"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="in-review">In Review</option>
                  <option value="resolved">Resolved</option>
                </select>

                <select
                  value={filters.severity}
                  onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
                  className="px-3 py-2 border border-border rounded-lg bg-background"
                >
                  <option value="all">All Severity</option>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>

                <select
                  value={filters.disease}
                  onChange={(e) => setFilters({ ...filters, disease: e.target.value })}
                  className="px-3 py-2 border border-border rounded-lg bg-background"
                >
                  <option value="all">All Diseases</option>
                  {diseases.map((disease) => (
                    <option key={disease} value={disease}>
                      {disease}
                    </option>
                  ))}
                </select>

                <Button
                  variant="outline"
                  onClick={() => setFilters({ status: "all", severity: "all", disease: "all", search: "" })}
                >
                  Reset
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Reports Table */}
        <Card>
          <CardHeader>
            <CardTitle>Reports ({filteredReports.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredReports.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No reports found</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">ID</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Animal</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Disease</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Location</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Severity</th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReports.map((report) => (
                      <tr key={report.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                        <td className="py-3 px-4 font-mono text-xs">{report.id}</td>
                        <td className="py-3 px-4">{report.animalName}</td>
                        <td className="py-3 px-4">{report.disease}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-1 text-xs">
                            <MapPin className="w-3 h-3" />
                            {report.location.lat.toFixed(2)}, {report.location.lng.toFixed(2)}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`text-xs px-2 py-1 rounded font-medium capitalize ${statusColors[report.status]}`}
                          >
                            {report.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`text-xs px-2 py-1 rounded font-medium capitalize ${severityColors[report.severity]}`}
                          >
                            {report.severity}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-xs text-muted-foreground">
                          {new Date(report.reportedDate).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
