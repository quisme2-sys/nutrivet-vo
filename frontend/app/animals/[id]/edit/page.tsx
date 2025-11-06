"use client"

import type React from "react"

import { useAuth } from "@/lib/auth-context"
import { useRouter, useParams } from "next/navigation"
import { UserLayout } from "@/components/layout/user-layout"
import { useState, useEffect } from "react"
import { getAnimalsByUserId, updateAnimal } from "@/lib/data-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default function EditAnimalPage() {
  const { isAuthenticated, user } = useAuth()
  const router = useRouter()
  const params = useParams()
  const [formData, setFormData] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "user") {
      router.push("/")
    } else {
      const animals = getAnimalsByUserId(user.id)
      const animal = animals.find((a) => a.id === params.id)
      if (animal) {
        setFormData(animal)
      } else {
        router.push("/animals")
      }
    }
  }, [isAuthenticated, user, router, params.id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      if (user && params.id) {
        updateAnimal(user.id, params.id as string, formData)
      }
      router.push("/animals")
    } finally {
      setIsLoading(false)
    }
  }

  if (!isAuthenticated || !formData) return null

  return (
    <UserLayout>
      <div className="p-6 max-w-2xl">
        <div className="flex items-center gap-2 mb-6">
          <Link href="/animals">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h2 className="text-2xl font-bold">Edit Animal</h2>
            <p className="text-sm text-muted-foreground">Update animal information</p>
          </div>
        </div>

        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  label="Animal Name"
                  value={formData.name}
                  onChange={(value) => setFormData({ ...formData, name: value })}
                />
                <div>
                  <label className="block text-sm font-medium mb-2">Species</label>
                  <select
                    value={formData.species}
                    onChange={(e) => setFormData({ ...formData, species: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background"
                  >
                    <option value="cattle">Cattle</option>
                    <option value="goat">Goat</option>
                    <option value="sheep">Sheep</option>
                    <option value="pig">Pig</option>
                    <option value="poultry">Poultry</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  label="Breed"
                  value={formData.breed}
                  onChange={(value) => setFormData({ ...formData, breed: value })}
                />
                <FormField
                  label="Age (years)"
                  type="number"
                  step="0.5"
                  value={formData.age}
                  onChange={(value) => setFormData({ ...formData, age: Number.parseFloat(value) })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  label="Weight (kg)"
                  type="number"
                  value={formData.weight}
                  onChange={(value) => setFormData({ ...formData, weight: Number.parseFloat(value) })}
                />
                <div>
                  <label className="block text-sm font-medium mb-2">Health Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background"
                  >
                    <option value="healthy">Healthy</option>
                    <option value="sick">Sick</option>
                    <option value="recovered">Recovered</option>
                    <option value="deceased">Deceased</option>
                  </select>
                </div>
              </div>

              <FormField
                label="Last Vaccine Date"
                type="date"
                value={formData.lastVaccine}
                onChange={(value) => setFormData({ ...formData, lastVaccine: value })}
              />

              <div>
                <label className="block text-sm font-medium mb-2">Additional Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-lg bg-background min-h-24"
                />
              </div>

              <div className="flex gap-3 justify-end pt-6">
                <Link href="/animals">
                  <Button variant="outline">Cancel</Button>
                </Link>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </UserLayout>
  )
}

function FormField({
  label,
  type = "text",
  step,
  value,
  onChange,
}: {
  label: string
  type?: string
  step?: string
  value: any
  onChange: (value: string) => void
}) {
  return (
    <div>
      <label className="block text-sm font-medium mb-2">{label}</label>
      <Input type={type} step={step} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}
