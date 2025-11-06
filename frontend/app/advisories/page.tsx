"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { UserLayout } from "@/components/layout/user-layout"
import { useState, useEffect } from "react"
import { getAdvisories } from "@/lib/data-store"
import { Card, CardContent } from "@/components/ui/card"
import { Bell, AlertTriangle, AlertCircle, Info } from "lucide-react"

export default function AdvisoriesPage() {
  const { isAuthenticated, user } = useAuth()
  const router = useRouter()
  const [advisories, setAdvisories] = useState<any[]>([])

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "user") {
      router.push("/")
    } else {
      setAdvisories(getAdvisories())
    }
  }, [isAuthenticated, user, router])

  if (!isAuthenticated) return null

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "urgent":
        return <AlertTriangle className="w-6 h-6 text-red-600" />
      case "warning":
        return <AlertCircle className="w-6 h-6 text-yellow-600" />
      case "info":
        return <Info className="w-6 h-6 text-blue-600" />
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "urgent":
        return "bg-red-50 border-red-200"
      case "warning":
        return "bg-yellow-50 border-yellow-200"
      case "info":
        return "bg-blue-50 border-blue-200"
    }
  }

  return (
    <UserLayout>
      <div className="p-6 space-y-6">
        <div>
          <h2 className="text-2xl font-bold mb-1">Advisories & Alerts</h2>
          <p className="text-muted-foreground">Latest health advisories and disease prevention guidelines</p>
        </div>

        {advisories.length === 0 ? (
          <Card className="p-12 text-center">
            <Bell className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="font-bold mb-2">No active advisories</h3>
            <p className="text-muted-foreground">Check back for updates on disease prevention</p>
          </Card>
        ) : (
          <div className="grid gap-4">
            {advisories.map((advisory) => (
              <Card key={advisory.id} className={`border-l-4 ${getSeverityColor(advisory.severity)}`}>
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    {getSeverityIcon(advisory.severity)}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="font-bold text-lg">{advisory.title}</h3>
                        <span
                          className={`text-xs px-3 py-1 rounded-full font-medium capitalize ${
                            advisory.severity === "urgent"
                              ? "bg-red-100 text-red-700"
                              : advisory.severity === "warning"
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {advisory.severity}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{advisory.content}</p>
                      <div className="flex gap-4 text-xs text-muted-foreground">
                        <span>Region: {advisory.region}</span>
                        <span>Posted: {new Date(advisory.postedDate).toLocaleDateString()}</span>
                        {advisory.disease && <span>Disease: {advisory.disease}</span>}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </UserLayout>
  )
}
