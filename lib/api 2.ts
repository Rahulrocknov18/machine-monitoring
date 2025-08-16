import { createClient } from "@supabase/supabase-js"

// Create a Supabase client for server-side operations
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || ""
const supabase = createClient(supabaseUrl, supabaseKey)

// Types
export interface ThresholdUpdate {
  component: string
  parameter: string
  lowerLimit: number
  upperLimit: number
  threshold: number
  failureProbability: string
}

export interface Alert {
  id: number
  component: string
  parameter: string
  value: number
  threshold: number
  timestamp: string
  severity: "low" | "medium" | "high"
  acknowledged: boolean
  message: string
}

export interface ComponentHistoricalData {
  id: number
  component: string
  timestamp: string
  average_value: number
  min_value: number
  max_value: number
  data_points: number
}

// Fetch thresholds for all components or a specific component
export async function getThresholds() {
  try {
    const { data, error } = await supabase.from("thresholds").select("*")

    if (error) {
      console.error("Error fetching thresholds:", error)
      return []
    }

    return data || []
  } catch (error) {
    console.error("Error in getThresholds:", error)
    return []
  }
}

// Get component data
export async function getComponentData(component?: string, limit?: number) {
  try {
    let query = supabase.from("component_data").select("*").order("timestamp", { ascending: false })

    if (component) {
      query = query.eq("component", component)
    }

    if (limit) {
      query = query.limit(limit)
    }

    const { data, error } = await query

    if (error) {
      console.error("Error fetching component data:", error)
      return []
    }

    return data || []
  } catch (error) {
    console.error("Error in getComponentData:", error)
    return []
  }
}

// Get predictions
export async function getPredictions() {
  try {
    const { data, error } = await supabase.from("predictions").select("*").order("timestamp", { ascending: false })

    if (error) {
      console.error("Error fetching predictions:", error)
      return []
    }

    return data || []
  } catch (error) {
    console.error("Error in getPredictions:", error)
    return []
  }
}

// Fetch dashboard data
export async function fetchDashboardData() {
  try {
    // Fetch component data
    const { data: componentData, error: componentError } = await supabase
      .from("component_data")
      .select("*")
      .order("timestamp", { ascending: false })
      .limit(100)

    if (componentError) {
      throw new Error(`Component data fetch failed: ${componentError.message}`)
    }

    // Fetch predictions
    const { data: predictionsData, error: predictionsError } = await supabase
      .from("predictions")
      .select("*")
      .order("timestamp", { ascending: false })
      .limit(50)

    if (predictionsError) {
      throw new Error(`Predictions fetch failed: ${predictionsError.message}`)
    }

    // Fetch alerts
    const { data: alertsData, error: alertsError } = await supabase
      .from("alerts")
      .select("*")
      .order("timestamp", { ascending: false })
      .limit(50)

    if (alertsError) {
      throw new Error(`Alerts fetch failed: ${alertsError.message}`)
    }

    return {
      daysUntilFailure: 100,
      daysUntilFailureChange: 0,
      failureRisk: "Low",
      failureRiskChange: "Stable",
      componentsMonitored: 4,
      activeAlerts: 2,
      alertsChange: 0,
      failureProbabilityData: [],
      componentInteractions: [],
      components: [],
      failurePredictions: [],
      alerts: alertsData,
      componentData: componentData,
      predictions: predictionsData,
    }
  } catch (error: any) {
    console.error("Error in fetchDashboardData:", error)
    throw error
  }
}

// Upload CSV file
export async function uploadCSV(file: File) {
  try {
    const formData = new FormData()
    formData.append("file", file)

    const response = await fetch("/api/upload-csv", {
      method: "POST",
      body: formData,
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || "Failed to upload CSV file")
    }

    return await response.json()
  } catch (error: any) {
    console.error("Error in uploadCSV:", error)
    throw error
  }
}

// Export data to CSV
export async function exportData(type: string) {
  try {
    const response = await fetch(`/api/export-data?type=${type}`)

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || `Failed to export ${type} data`)
    }

    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${type}-data.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  } catch (error: any) {
    console.error("Error in exportData:", error)
    throw error
  }
}

// Fetch component data
export async function fetchComponentData() {
  try {
    const response = await fetch("/api/component-data")

    if (!response.ok) {
      throw new Error("Failed to fetch component data")
    }

    return await response.json()
  } catch (error: any) {
    console.error("Error in fetchComponentData:", error)
    throw error
  }
}
