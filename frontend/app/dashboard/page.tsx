"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { UserLayout } from "@/components/layout/user-layout"
import { useEffect } from "react"

export default function UserDashboard() {
  const { isAuthenticated, user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "user") {
      router.push("/")
    }
  }, [isAuthenticated, user, router])

  if (!isAuthenticated) return null

  return (
    <UserLayout>
      <div className="p-6 space-y-6">
        <div>
          <h2 className="text-2xl font-bold mb-1">Welcome back, {user?.name}!</h2>
          <p className="text-muted-foreground">Monitor your livestock health and disease reports</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard title="Total Animals" value="24" subtitle="Active livestock" trend={5} />
          <StatCard title="Health Status" value="23" subtitle="Healthy animals" trend={-1} />
          <StatCard title="Reports" value="1" subtitle="Pending review" trend={0} color="accent" />
          <StatCard title="Advisories" value="3" subtitle="New this week" trend={2} />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <QuickActionCard
            title="Report Disease"
            description="Submit a new disease report with location"
            href="/reports/new"
          />
          <QuickActionCard title="Add Animal" description="Register a new animal to your herd" href="/animals/new" />
        </div>

        {/* Recent Activity */}
        <div className="bg-card rounded-lg border border-border p-6">
          <h3 className="font-bold mb-4">Recent Activity</h3>
          <div className="space-y-3">
            <ActivityItem
              title="Disease report submitted"
              description="Report for cattle #12 - Foot and Mouth"
              time="2 hours ago"
            />
            <ActivityItem
              title="Advisory received"
              description="New preventive measures for viral infections"
              time="1 day ago"
            />
            <ActivityItem title="Animal added" description="Goat #45 registered to your herd" time="3 days ago" />
          </div>
        </div>
      </div>
    </UserLayout>
  )
}

function StatCard({
  title,
  value,
  subtitle,
  trend,
  color = "primary",
}: {
  title: string
  value: string
  subtitle: string
  trend?: number
  color?: string
}) {
  return (
    <div className="bg-card rounded-lg border border-border p-4">
      <p className="text-sm text-muted-foreground mb-1">{title}</p>
      <p className="text-3xl font-bold mb-2">{value}</p>
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">{subtitle}</p>
        {trend !== undefined && (
          <span className={`text-xs font-medium ${trend >= 0 ? "text-green-600" : "text-red-600"}`}>
            {trend >= 0 ? "+" : ""}
            {trend}%
          </span>
        )}
      </div>
    </div>
  )
}

function QuickActionCard({ title, description, href }: { title: string; description: string; href: string }) {
  return (
    <a
      href={href}
      className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg border border-primary/20 p-6 hover:border-primary/40 transition-colors cursor-pointer"
    >
      <h4 className="font-bold mb-1">{title}</h4>
      <p className="text-sm text-muted-foreground mb-4">{description}</p>
      <div className="text-primary text-sm font-medium">Get started →</div>
    </a>
  )
}

function ActivityItem({ title, description, time }: { title: string; description: string; time: string }) {
  return (
    <div className="pb-3 border-b border-border last:border-0">
      <p className="font-medium text-sm">{title}</p>
      <p className="text-xs text-muted-foreground mt-1">{description}</p>
      <p className="text-xs text-muted-foreground mt-1">{time}</p>
    </div>
  )
}
