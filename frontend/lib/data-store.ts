interface Animal {
  id: string
  name: string
  species: "cattle" | "goat" | "sheep" | "pig" | "poultry"
  breed: string
  age: number
  weight: number
  status: "healthy" | "sick" | "recovered" | "deceased"
  lastVaccine?: string
  notes?: string
}

interface DiseaseReport {
  id: string
  animalId: string
  animalName: string
  disease: string
  symptoms: string[]
  reportedDate: string
  location: { lat: number; lng: number }
  status: "pending" | "in-review" | "resolved"
  severity: "low" | "medium" | "high"
  notes?: string
  userId: string
}

interface Advisory {
  id: string
  title: string
  content: string
  disease?: string
  postedDate: string
  region: string
  severity: "info" | "warning" | "urgent"
}

interface Notification {
  id: string
  userId: string
  title: string
  message: string
  type: "disease" | "advisory" | "system"
  read: boolean
  createdAt: string
}

// In-memory store
const animals: Map<string, Animal[]> = new Map()
let diseaseReports: DiseaseReport[] = []
let advisories: Advisory[] = []
const notifications: Map<string, Notification[]> = new Map()

// Demo data
export function initializeStore() {
  const sampleAnimals: Animal[] = [
    {
      id: "1",
      name: "Bessie",
      species: "cattle",
      breed: "Holstein",
      age: 5,
      weight: 650,
      status: "healthy",
      lastVaccine: "2024-09-15",
    },
    {
      id: "2",
      name: "Daisy",
      species: "cattle",
      breed: "Jersey",
      age: 3,
      weight: 520,
      status: "healthy",
      lastVaccine: "2024-10-01",
    },
    {
      id: "3",
      name: "Fluffy",
      species: "goat",
      breed: "Alpine",
      age: 2,
      weight: 85,
      status: "healthy",
      lastVaccine: "2024-08-20",
    },
    {
      id: "4",
      name: "Woolly",
      species: "sheep",
      breed: "Dorper",
      age: 4,
      weight: 95,
      status: "sick",
      lastVaccine: "2024-07-10",
      notes: "Respiratory issues",
    },
    {
      id: "5",
      name: "Pepper",
      species: "pig",
      breed: "Duroc",
      age: 1.5,
      weight: 250,
      status: "healthy",
      lastVaccine: "2024-09-30",
    },
  ]

  animals.set("demo-user", sampleAnimals)

  diseaseReports = [
    {
      id: "rep-001",
      animalId: "1",
      animalName: "Bessie",
      disease: "Foot and Mouth Disease",
      symptoms: ["Limping", "Mouth ulcers"],
      reportedDate: "2024-11-05",
      location: { lat: -1.2865, lng: 36.8172 },
      status: "resolved",
      severity: "high",
      userId: "demo-user",
    },
    {
      id: "rep-002",
      animalId: "4",
      animalName: "Woolly",
      disease: "Respiratory Infection",
      symptoms: ["Coughing", "Nasal discharge"],
      reportedDate: "2024-11-04",
      location: { lat: -1.2821, lng: 36.8155 },
      status: "in-review",
      severity: "medium",
      userId: "demo-user",
    },
  ]

  advisories = [
    {
      id: "adv-001",
      title: "Preventive Measures for Foot & Mouth",
      content: "Increase biosecurity measures. Isolate affected animals immediately.",
      disease: "Foot and Mouth Disease",
      postedDate: "2024-11-04",
      region: "Nairobi",
      severity: "urgent",
    },
    {
      id: "adv-002",
      title: "New Vaccination Schedule Released",
      content: "Updated vaccination schedule now available for all livestock.",
      postedDate: "2024-11-03",
      region: "National",
      severity: "info",
    },
  ]
}

// Animal operations
export function getAnimalsByUserId(userId: string): Animal[] {
  return animals.get(userId) || []
}

export function addAnimal(userId: string, animal: Omit<Animal, "id">): Animal {
  const newAnimal: Animal = { ...animal, id: Math.random().toString(36).substr(2, 9) }
  const userAnimals = animals.get(userId) || []
  userAnimals.push(newAnimal)
  animals.set(userId, userAnimals)
  return newAnimal
}

export function updateAnimal(userId: string, animalId: string, updates: Partial<Animal>): Animal | null {
  const userAnimals = animals.get(userId)
  if (!userAnimals) return null
  const index = userAnimals.findIndex((a) => a.id === animalId)
  if (index === -1) return null
  userAnimals[index] = { ...userAnimals[index], ...updates }
  return userAnimals[index]
}

export function deleteAnimal(userId: string, animalId: string): boolean {
  const userAnimals = animals.get(userId)
  if (!userAnimals) return false
  const filtered = userAnimals.filter((a) => a.id !== animalId)
  animals.set(userId, filtered)
  return true
}

// Disease Report operations
export function getDiseaseReports(userId?: string): DiseaseReport[] {
  return userId ? diseaseReports.filter((r) => r.userId === userId) : diseaseReports
}

export function addDiseaseReport(report: Omit<DiseaseReport, "id">): DiseaseReport {
  const newReport: DiseaseReport = { ...report, id: `rep-${Math.random().toString(36).substr(2, 9)}` }
  diseaseReports.push(newReport)
  return newReport
}

// Advisory operations
export function getAdvisories(): Advisory[] {
  return advisories
}

// Notification operations
export function getNotifications(userId: string): Notification[] {
  return notifications.get(userId) || []
}

export function addNotification(notification: Omit<Notification, "id">): Notification {
  const newNotification: Notification = { ...notification, id: Math.random().toString(36).substr(2, 9) }
  const userNotifications = notifications.get(notification.userId) || []
  userNotifications.push(newNotification)
  notifications.set(notification.userId, userNotifications)
  return newNotification
}

export function markNotificationAsRead(userId: string, notificationId: string): boolean {
  const userNotifications = notifications.get(userId)
  if (!userNotifications) return false
  const notif = userNotifications.find((n) => n.id === notificationId)
  if (notif) notif.read = true
  return true
}
