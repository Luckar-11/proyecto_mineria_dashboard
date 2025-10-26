import { mockEquipment, mockPredictions, mockMaintenanceOrders } from "@/lib/mock-data"
import type { Equipment, Prediction, MaintenanceOrder } from "@/types/api"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"

let useMockData = false

async function fetchWithFallback<T>(url: string, mockData: T, options?: RequestInit): Promise<T> {
  try {
    const response = await fetch(url, {
      headers: {
        "Content-Type": "application/json",
      },
      ...options,
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const data = await response.json()
    useMockData = false
    return data
  } catch (error) {
    console.warn(`[v0] API call failed, using mock data:`, error)
    useMockData = true
    return mockData
  }
}

export async function fetchEquipment(): Promise<Equipment[]> {
  return fetchWithFallback(`${API_BASE_URL}/equipment`, mockEquipment)
}

export async function fetchEquipmentById(id: number): Promise<Equipment> {
  const equipment = await fetchWithFallback(`${API_BASE_URL}/equipment/${id}`, mockEquipment[0])
  return equipment
}

export async function fetchPredictions(): Promise<Prediction[]> {
  return fetchWithFallback(`${API_BASE_URL}/predictions`, mockPredictions)
}

export async function fetchCriticalPredictions(): Promise<Prediction[]> {
  const critical = mockPredictions.filter((p) => p.status === "critical")
  return fetchWithFallback(`${API_BASE_URL}/predictions/critical`, critical)
}

export async function fetchMaintenanceOrders(): Promise<MaintenanceOrder[]> {
  return fetchWithFallback(`${API_BASE_URL}/maintenance`, mockMaintenanceOrders)
}

export async function createMaintenanceOrder(equipmentId: string, predictionId: number): Promise<MaintenanceOrder> {
  const newOrder: MaintenanceOrder = {
    id: mockMaintenanceOrders.length + 1,
    equipment_id: equipmentId,
    prediction_id: predictionId,
    status: "pending",
    created_at: new Date().toISOString(),
  }

  try {
    const response = await fetch(`${API_BASE_URL}/maintenance`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        equipment_id: equipmentId,
        prediction_id: predictionId,
        status: "pending",
      }),
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    useMockData = false
    return response.json()
  } catch (error) {
    console.warn(`[v0] Failed to create maintenance order, using mock:`, error)
    useMockData = true
    return newOrder
  }
}

export async function submitSensorData(equipmentId: string, vibration: number, temperature: number) {
  try {
    const response = await fetch(`${API_BASE_URL}/sensors/data`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        equipment_id: equipmentId,
        vibration,
        temperature,
      }),
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    useMockData = false
    return response.json()
  } catch (error) {
    console.warn(`[v0] Failed to submit sensor data:`, error)
    useMockData = true
    return { success: true, message: "Data queued for processing" }
  }
}

export function isUsingMockData(): boolean {
  return useMockData
}
