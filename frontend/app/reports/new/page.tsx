"use client"

import type React from "react"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { UserLayout } from "@/components/layout/user-layout"
import { useState, useEffect } from "react"
import { getAnimalsByUserId, addDiseaseReport } from "@/lib/data-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, MapPin } from "lucide-react"
import Link from "next/link"

const COMMON_DISEASES = [
  "Foot and Mouth Disease",
  "Mastitis",
  "Pneumonia",
  "Diarrhea",
  "Brucellosis",
  "Tuberculosis",
  "Anthrax",
  "Rift Valley Fever",
  "East Coast Fever",
  "Other",
]

const COMMON_SYMPTOMS = [
  "Fever",
  "Limping",
  "Mouth ulcers",
  "Nasal discharge",
  "Coughing",
  "Diarrhea",
  "Lethargy",
  "Loss of appetite",
  "Swollen udder",
  "Lameness",
]

export default function NewReportPage() {
  const { isAuthenticated, user } = useAuth()
  const router = useRouter()
  const [animals, setAnimals] = useState<any[]>([])
  const [formData, setFormData] = useState({
    animalId: "",
    disease: "",
    symptoms: [] as string[],
    latitude: "-1.2865",
    longitude: "36.8172",
    severity: "medium",
    notes: "",
  })
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "user") {
      router.push("/")
    } else {
      const userAnimals = getAnimalsByUserId(user.id)
      setAnimals(userAnimals)
      if (userAnimals.length > 0) {
        setFormData((prev) => ({ ...prev, animalId: userAnimals[0].id }))
      }
    }
  }, [isAuthenticated, user, router])

  const handleSymptomToggle = (symptom: string) => {
    setFormData((prev) => ({
      ...prev,
      symptoms: prev.symptoms.includes(symptom)
        ? prev.symptoms.filter((s) => s !== symptom)
        : [...prev.symptoms, symptom],
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const animal = animals.find((a) => a.id === formData.animalId)
      if (user && animal) {
        addDiseaseReport({
          animalId: formData.animalId,
          animalName: animal.name,
          disease: formData.disease,
          symptoms: formData.symptoms,
          reportedDate: new Date().toISOString().split("T")[0],
          location: {
            lat: Number.parseFloat(formData.latitude),
            lng: Number.parseFloat(formData.longitude),
          },
          status: "pending",
          severity: formData.severity as any,
          notes: formData.notes,
          userId: user.id,
        })
      }
      router.push("/reports")
    } finally {
      setIsLoading(false)
    }
  }

  const getCurrentLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        setFormData((prev) => ({
          ...prev,
          latitude: position.coords.latitude.toString(),
          longitude: position.coords.longitude.toString(),
        }))
      })
    }
  }

  if (!isAuthenticated) return null

  return (
    <UserLayout>
      <div className="p-6 max-w-3xl">
        <div className="flex items-center gap-2 mb-6">
          <Link href="/reports">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h2 className="text-2xl font-bold">Report Disease</h2>
            <p className="text-sm text-muted-foreground">Submit a new disease incident with location</p>
          </div>
        </div>

        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Animal *</label>
                  <select
                    value={formData.animalId}
                    onChange={(e) => setFormData({ ...formData, animalId: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background"
                    required
                  >
                    <option value="">Select an animal</option>
                    {animals.map((animal) => (
                      <option key={animal.id} value={animal.id}>
                        {animal.name} ({animal.species})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Disease *</label>
                  <select
                    value={formData.disease}
                    onChange={(e) => setFormData({ ...formData, disease: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg bg-background"
                    required
                  >
                    <option value="">Select a disease</option>
                    {COMMON_DISEASES.map((disease) => (
                      <option key={disease} value={disease}>
                        {disease}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-3">Symptoms Observed *</label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {COMMON_SYMPTOMS.map((symptom) => (
                    <label
                      key={symptom}
                      className="flex items-center gap-2 p-2 border border-border rounded-lg hover:bg-muted cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={formData.symptoms.includes(symptom)}
                        onChange={() => handleSymptomToggle(symptom)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm">{symptom}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium">Location *</label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-2 bg-transparent"
                    onClick={getCurrentLocation}
                  >
                    <MapPin className="w-4 h-4" />
                    Use Current Location
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Latitude</label>
                    <Input
                      type="number"
                      step="0.0001"
                      value={formData.latitude}
                      onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Longitude</label>
                    <Input
                      type="number"
                      step="0.0001"
                      value={formData.longitude}
                      onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                      required
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Severity *</label>
                <select
                  value={formData.severity}
                  onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-lg bg-background"
                >
                  <option value="low">Low - Minor symptoms</option>
                  <option value="medium">Medium - Moderate symptoms</option>
                  <option value="high">High - Severe symptoms</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Additional Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Any additional information about this incident..."
                  className="w-full px-3 py-2 border border-border rounded-lg bg-background min-h-24"
                />
              </div>

              <div className="flex gap-3 justify-end pt-6 border-t border-border">
                <Link href="/reports">
                  <Button variant="outline">Cancel</Button>
                </Link>
                <Button type="submit" disabled={isLoading || !formData.disease || formData.symptoms.length === 0}>
                  {isLoading ? "Submitting..." : "Submit Report"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </UserLayout>
  )
}
