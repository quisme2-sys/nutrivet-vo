"use client"

import type React from "react"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Menu, LogOut, LayoutDashboard, FileText, Users, BarChart3, Bell } from "lucide-react"
import { useState } from "react"
import Link from "next/link"

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { logout, user } = useAuth()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside
        className={`${sidebarOpen ? "w-64" : "w-20"} bg-card border-r border-border transition-all duration-300 flex flex-col`}
      >
        <div className="p-4 flex items-center justify-between border-b border-border">
          {sidebarOpen && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
                <span className="text-accent-foreground font-bold text-sm">NV</span>
              </div>
              <span className="font-bold">NutriVet Bansud</span>
            </div>
          )}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1 hover:bg-muted rounded">
            <Menu className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <NavItem
            href="/admin/dashboard"
            icon={<LayoutDashboard className="w-5 h-5" />}
            label="Dashboard"
            open={sidebarOpen}
          />
          <NavItem
            href="/admin/reports"
            icon={<FileText className="w-5 h-5" />}
            label="Disease Reports"
            open={sidebarOpen}
          />
          <NavItem
            href="/admin/analytics"
            icon={<BarChart3 className="w-5 h-5" />}
            label="Analytics"
            open={sidebarOpen}
          />
          <NavItem
            href="/admin/users"
            icon={<Users className="w-5 h-5" />}
            label="User Management"
            open={sidebarOpen}
          />
        </nav>

        <div className="p-4 border-t border-border space-y-2">
          {sidebarOpen && <div className="px-2 py-2 text-xs text-muted-foreground truncate">Admin: {user?.name}</div>}
          <Button variant="ghost" className="w-full justify-start" onClick={handleLogout}>
            <LogOut className="w-5 h-5" />
            {sidebarOpen && <span className="ml-2">Logout</span>}
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-card border-b border-border p-4 flex items-center justify-between">
          <h1 className="text-xl font-bold">NutriVet Admin Dashboard</h1>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon">
              <Bell className="w-5 h-5" />
            </Button>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto bg-gradient-to-br from-primary/2 via-background to-accent/2">
          {children}
        </div>
      </main>
    </div>
  )
}

function NavItem({ href, icon, label, open }: { href: string; icon: React.ReactNode; label: string; open: boolean }) {
  return (
    <Link href={href}>
      <div className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted cursor-pointer transition-colors">
        {icon}
        {open && <span className="text-sm">{label}</span>}
      </div>
    </Link>
  )
}
