"use client"

import type React from "react"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { UserLayout } from "@/components/layout/user-layout"
import { useState, useEffect } from "react"
import { getDiseaseReports } from "@/lib/data-store"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { Plus, MapPin, AlertTriangle, CheckCircle2, Clock } from "lucide-react"

export default function ReportsPage() {
  const { isAuthenticated, user } = useAuth()
  const router = useRouter()
  const [reports, setReports] = useState<any[]>([])

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "user") {
      router.push("/")
    } else {
      setReports(getDiseaseReports(user.id))
    }
  }, [isAuthenticated, user, router])

  if (!isAuthenticated) return null

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "resolved":
        return <CheckCircle2 className="w-5 h-5 text-green-600" />
      case "in-review":
        return <Clock className="w-5 h-5 text-blue-600" />
      case "pending":
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />
    }
  }

  return (
    <UserLayout>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-1">Disease Reports</h2>
            <p className="text-muted-foreground">Submit and track disease incidents</p>
          </div>
          <Link href="/reports/new">
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              New Report
            </Button>
          </Link>
        </div>

        {reports.length === 0 ? (
          <Card className="p-12 text-center">
            <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="font-bold mb-2">No reports yet</h3>
            <p className="text-muted-foreground mb-4">Submit your first disease report</p>
            <Link href="/reports/new">
              <Button>Create New Report</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid gap-4">
            {reports.map((report) => (
              <ReportCard key={report.id} report={report} getStatusIcon={getStatusIcon} />
            ))}
          </div>
        )}
      </div>
    </UserLayout>
  )
}

function ReportCard({ report, getStatusIcon }: { report: any; getStatusIcon: (status: string) => React.ReactNode }) {
  const severityColors = {
    low: "bg-blue-100 text-blue-700",
    medium: "bg-yellow-100 text-yellow-700",
    high: "bg-red-100 text-red-700",
  }

  const statusColors = {
    pending: "bg-yellow-100 text-yellow-700",
    "in-review": "bg-blue-100 text-blue-700",
    resolved: "bg-green-100 text-green-700",
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-4">
            {getStatusIcon(report.status)}
            <div className="flex-1">
              <h3 className="font-bold text-lg">{report.disease}</h3>
              <p className="text-sm text-muted-foreground mb-2">Animal: {report.animalName}</p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                <MapPin className="w-4 h-4" />
                <span>
                  Lat: {report.location.lat.toFixed(4)}, Lng: {report.location.lng.toFixed(4)}
                </span>
              </div>
              <div className="flex gap-2 flex-wrap">
                {report.symptoms.map((symptom: string) => (
                  <span key={symptom} className="text-xs bg-muted px-2 py-1 rounded">
                    {symptom}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <span className={`text-xs px-3 py-1 rounded-full font-medium capitalize ${statusColors[report.status]}`}>
              {report.status}
            </span>
            <span
              className={`text-xs px-3 py-1 rounded-full font-medium capitalize text-center ${severityColors[report.severity]}`}
            >
              {report.severity}
            </span>
          </div>
        </div>

        {report.notes && (
          <div className="mb-4 p-3 bg-muted rounded-lg">
            <p className="text-sm">
              <span className="font-medium">Notes:</span> {report.notes}
            </p>
          </div>
        )}

        <p className="text-xs text-muted-foreground">Reported: {new Date(report.reportedDate).toLocaleDateString()}</p>
      </CardContent>
    </Card>
  )
}
