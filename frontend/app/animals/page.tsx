"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { UserLayout } from "@/components/layout/user-layout"
import { useState, useEffect } from "react"
import { getAnimalsByUserId, deleteAnimal } from "@/lib/data-store"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { Plus, Trash2, Edit, AlertCircle } from "lucide-react"

export default function AnimalsPage() {
  const { isAuthenticated, user } = useAuth()
  const router = useRouter()
  const [animals, setAnimals] = useState<any[]>([])

  useEffect(() => {
    if (!isAuthenticated || user?.role !== "user") {
      router.push("/")
    } else {
      setAnimals(getAnimalsByUserId(user.id))
    }
  }, [isAuthenticated, user, router])

  const handleDelete = (animalId: string) => {
    if (user && deleteAnimal(user.id, animalId)) {
      setAnimals(getAnimalsByUserId(user.id))
    }
  }

  if (!isAuthenticated) return null

  return (
    <UserLayout>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold mb-1">My Animals</h2>
            <p className="text-muted-foreground">Manage your livestock inventory</p>
          </div>
          <Link href="/animals/new">
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              Add Animal
            </Button>
          </Link>
        </div>

        {animals.length === 0 ? (
          <Card className="p-12 text-center">
            <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="font-bold mb-2">No animals yet</h3>
            <p className="text-muted-foreground mb-4">Start by adding your first animal to the system</p>
            <Link href="/animals/new">
              <Button>Add Your First Animal</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid gap-4">
            {animals.map((animal) => (
              <AnimalCard key={animal.id} animal={animal} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
    </UserLayout>
  )
}

function AnimalCard({ animal, onDelete }: { animal: any; onDelete: (id: string) => void }) {
  const statusColors = {
    healthy: "bg-green-100 text-green-700",
    sick: "bg-red-100 text-red-700",
    recovered: "bg-blue-100 text-blue-700",
    deceased: "bg-gray-100 text-gray-700",
  }

  const speciesIcons: { [key: string]: string } = {
    cattle: "🐄",
    goat: "🐐",
    sheep: "🐑",
    pig: "🐷",
    poultry: "🐔",
  }

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="text-4xl">{speciesIcons[animal.species] || "🐾"}</div>
            <div>
              <h3 className="font-bold text-lg">{animal.name}</h3>
              <p className="text-sm text-muted-foreground">{animal.breed}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <span className={`text-xs px-3 py-1 rounded-full font-medium capitalize ${statusColors[animal.status]}`}>
              {animal.status}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <InfoItem label="Age" value={`${animal.age} years`} />
          <InfoItem label="Weight" value={`${animal.weight} kg`} />
          <InfoItem label="Species" value={animal.species.charAt(0).toUpperCase() + animal.species.slice(1)} />
          <InfoItem label="Last Vaccine" value={animal.lastVaccine || "Not recorded"} />
        </div>

        {animal.notes && (
          <div className="mb-4 p-3 bg-muted rounded-lg">
            <p className="text-sm">
              <span className="font-medium">Notes:</span> {animal.notes}
            </p>
          </div>
        )}

        <div className="flex gap-2 justify-end">
          <Link href={`/animals/${animal.id}/edit`}>
            <Button variant="outline" size="sm" className="gap-2 bg-transparent">
              <Edit className="w-4 h-4" />
              Edit
            </Button>
          </Link>
          <Button
            variant="outline"
            size="sm"
            className="gap-2 text-destructive hover:bg-destructive/10 bg-transparent"
            onClick={() => onDelete(animal.id)}
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground mb-1">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  )
}
