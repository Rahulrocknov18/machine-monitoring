import type { DashboardData } from "./types"
// Remove this import
// import { createClient } from "@/lib/supabase/client"
// Use our new Supabase utility instead
import { getSupabase } from "@/lib/supabase"

// Generic fetch function for API endpoints
export async function fetchApi(endpoint: string, options?: RequestInit) {
  const response = await fetch(`/api/${endpoint}`, options)
  if (!response.ok) {
    throw new Error(`API error: ${response.statusText}`)
  }
  return response.json()
}

// Component data functions
export async function getComponentData(component?: string, limit = 100) {
  const params = new URLSearchParams()
  if (component) params.append("component", component)
  if (limit) params.append("limit", limit.toString())

  return fetchApi(`component-data?${params.toString()}`)
}

// Prediction functions
export async function getPredictions(component?: string, limit = 50) {
  const params = new URLSearchParams()
  if (component) params.append("component", component)
  if (limit) params.append("limit", limit.toString())

  return fetchApi(`predictions?${params.toString()}`)
}

// Alert functions
// Update the getAlerts function to use a higher default limit
export async function getAlerts(component?: string, status?: string, limit = 500) {
  // Changed from 50 to 500
  const params = new URLSearchParams()
  if (component) params.append("component", component)
  if (status) params.append("status", status)
  if (limit) params.append("limit", limit.toString())

  return fetchApi(`alerts?${params.toString()}`)
}

// Direct Supabase access (client-side)
export async function queryComponentData(component?: string, limit = 100) {
  const supabase = await getSupabase()

  let query = supabase.from("component_data").select("*").order("timestamp", { ascending: false }).limit(limit)

  if (component) {
    query = query.eq("component", component)
  }

  const { data, error } = await query
  if (error) throw error
  return data
}

export async function queryPredictions(component?: string, limit = 50) {
  const supabase = await getSupabase()

  let query = supabase.from("predictions").select("*").order("timestamp", { ascending: false }).limit(limit)

  if (component) {
    query = query.eq("component", component)
  }

  const { data, error } = await query
  if (error) throw error
  return data
}

export async function queryAlerts(component?: string, status?: string, limit = 50) {
  const supabase = await getSupabase()

  let query = supabase.from("alerts").select("*").order("timestamp", { ascending: false }).limit(limit)

  if (component) {
    query = query.eq("component", component)
  }

  if (status) {
    query = query.eq("status", status)
  }

  const { data, error } = await query
  if (error) throw error
  return data
}

// Fetch dashboard data from the database
export async function fetchDashboardData(): Promise<DashboardData> {
  try {
    // Initialize with default values
    let dashboardData: DashboardData = {
      daysUntilFailure: 0,
      daysUntilFailureChange: 0,
      failureRisk: "Unknown",
      failureRiskChange: "No change",
      componentsMonitored: 0,
      activeAlerts: 0,
      alertsChange: 0,
      failureProbabilityData: [],
      componentInteractions: [],
      components: [],
      failurePredictions: [],
      alerts: [],
    }

    // Fetch component data
    const componentData = await fetchComponentData()

    if (componentData.length === 0) {
      // Return mock data if no data is available
      return getMockDashboardData()
    }

    // Process component data
    const components = processComponentData(componentData)

    // Fetch predictions
    const predictions = await fetchPredictions()

    // Fetch thresholds
    const thresholds = await fetchThresholds()

    // Calculate failure probability
    const { failureProbability, daysUntilFailure } = calculateFailureProbability(componentData, thresholds)

    // Generate failure probability data
    const failureProbabilityData = generateFailureProbabilityData(failureProbability)

    // Generate component interactions
    const componentInteractions = generateComponentInteractions(componentData)

    // Generate failure predictions
    const failurePredictions = generateFailurePredictions(componentData, thresholds)

    // Generate alerts
    const alerts = generateAlerts(componentData, thresholds)

    // Update dashboard data
    dashboardData = {
      daysUntilFailure,
      daysUntilFailureChange: 0, // Calculate based on previous prediction
      failureRisk: getFailureRisk(failureProbability),
      failureRiskChange: "Based on uploaded data",
      componentsMonitored: getUniqueComponents(componentData).length,
      activeAlerts: alerts.length,
      alertsChange: 0, // Calculate based on previous alerts
      failureProbabilityData,
      componentInteractions,
      components,
      failurePredictions,
      alerts,
    }

    return dashboardData
  } catch (error) {
    console.error("Error fetching dashboard data:", error)
    // Return mock data if there's an error
    return getMockDashboardData()
  }
}

// Process component data to get components with parameters
function processComponentData(data: any[]): any[] {
  const componentMap = new Map()

  // Group data by component
  data.forEach((item) => {
    if (!componentMap.has(item.component)) {
      componentMap.set(item.component, {
        id: item.component.toLowerCase().replace(/\s+/g, "-"),
        name: item.component,
        health: 100, // Default health
        parameters: new Map(),
      })
    }

    const component = componentMap.get(item.component)

    // Add parameter if it doesn't exist
    if (!component.parameters.has(item.parameter)) {
      component.parameters.set(item.parameter, {
        id: item.parameter.toLowerCase().replace(/\s+/g, "-"),
        name: item.parameter,
        value: item.value,
        minValue: item.value,
        maxValue: item.value,
        threshold: item.value,
        status: "Normal",
      })
    } else {
      // Update parameter values
      const parameter = component.parameters.get(item.parameter)
      parameter.value = item.value
      parameter.minValue = Math.min(parameter.minValue, item.value)
      parameter.maxValue = Math.max(parameter.maxValue, item.value)
    }
  })

  // Convert maps to arrays
  const components = Array.from(componentMap.values()).map((component) => {
    return {
      ...component,
      parameters: Array.from(component.parameters.values()),
    }
  })

  return components
}

// Calculate failure probability based on component data and thresholds
function calculateFailureProbability(
  data: any[],
  thresholds: any[],
): { failureProbability: number; daysUntilFailure: number } {
  // Simple calculation for demo purposes
  // In a real application, this would use the ML model

  let failureProbability = 0.1 // Base probability
  let daysUntilFailure = 365 // Default

  // Check if any values are outside thresholds
  data.forEach((item) => {
    const threshold = thresholds.find((t) => t.component === item.component && t.parameter === item.parameter)

    if (threshold) {
      if (item.value < threshold.lowerLimit || item.value > threshold.upperLimit) {
        // Increase probability based on how far outside the threshold
        const deviation =
          Math.max(threshold.lowerLimit - item.value, item.value - threshold.upperLimit) /
          Math.max(threshold.upperLimit - threshold.lowerLimit, 1)

        // Weight by failure probability
        const weight =
          threshold.failureProbability === "High" ? 0.2 : threshold.failureProbability === "Medium" ? 0.1 : 0.05

        failureProbability += deviation * weight

        // Reduce days until failure
        const dayReduction = Math.round(deviation * weight * 365)
        daysUntilFailure = Math.min(daysUntilFailure, 365 - dayReduction)
      }
    }
  })

  // Cap probability at 1.0
  failureProbability = Math.min(failureProbability, 1.0)

  return { failureProbability, daysUntilFailure }
}

// Generate failure probability data for chart
function generateFailureProbabilityData(baseProbability: number) {
  const data = []
  for (let i = 0; i <= 365; i += 30) {
    // Exponential growth of probability
    const probability = baseProbability * Math.exp(i / 150)
    data.push({
      day: `Day ${i}`,
      probability: Math.min(probability, 0.9), // Cap at 0.9
    })
  }
  return data
}

// Generate component interactions for chart
function generateComponentInteractions(data: any[]) {
  const components = getUniqueComponents(data)
  const interactions = []

  // Generate interactions between components
  for (let i = 0; i < components.length; i++) {
    for (let j = i + 1; j < components.length; j++) {
      interactions.push({
        name: `${components[i]}-${components[j]}`,
        value: Math.floor(Math.random() * 30) + 10, // Random value for demo
      })
    }
  }

  // Sort by value and take top 5
  return interactions.sort((a, b) => b.value - a.value).slice(0, 5)
}

// Generate failure predictions for components
function generateFailurePredictions(data: any[], thresholds: any[]) {
  const components = getUniqueComponents(data)
  return components.map((component) => {
    // Filter data for this component
    const componentData = data.filter((item) => item.component === component)

    // Calculate days until failure
    let daysUntilFailure = 365

    componentData.forEach((item) => {
      const threshold = thresholds.find((t) => t.component === item.component && t.parameter === item.parameter)

      if (threshold) {
        if (item.value < threshold.lowerLimit || item.value > threshold.upperLimit) {
          // Reduce days based on how far outside threshold
          const deviation =
            Math.max(threshold.lowerLimit - item.value, item.value - threshold.upperLimit) /
            Math.max(threshold.upperLimit - threshold.lowerLimit, 1)

          const dayReduction = Math.round(deviation * 365)
          daysUntilFailure = Math.min(daysUntilFailure, 365 - dayReduction)
        }
      }
    })

    return {
      component,
      daysUntilFailure,
    }
  })
}

// Generate alerts based on component data and thresholds
function generateAlerts(data: any[], thresholds: any[]) {
  const alerts = []

  data.forEach((item) => {
    const threshold = thresholds.find((t) => t.component === item.component && t.parameter === item.parameter)

    if (threshold) {
      // Check if value is outside min/max limits (Critical)
      if (item.value < threshold.lowerLimit || item.value > threshold.upperLimit) {
        alerts.push({
          id: `alert-${alerts.length + 1}`,
          component: item.component,
          parameter: item.parameter,
          value: item.value,
          threshold: `${threshold.lowerLimit} - ${threshold.upperLimit}`,
          severity: "High",
          status: "Active",
          time: new Date(item.timestamp).toLocaleString(),
        })
      }
      // Check if value is approaching threshold (Warning)
      else if (
        // For upper thresholds (threshold is closer to upperLimit)
        (threshold.threshold > (threshold.lowerLimit + threshold.upperLimit) / 2 && item.value > threshold.threshold) ||
        // For lower thresholds (threshold is closer to lowerLimit)
        (threshold.threshold <= (threshold.lowerLimit + threshold.upperLimit) / 2 && item.value < threshold.threshold)
      ) {
        alerts.push({
          id: `alert-${alerts.length + 1}`,
          component: item.component,
          parameter: item.parameter,
          value: item.value,
          threshold: `Threshold: ${threshold.threshold}`,
          severity: "Medium",
          status: "Active",
          time: new Date(item.timestamp).toLocaleString(),
        })
      }
    }
  })

  return alerts
}

// Get unique components from data
function getUniqueComponents(data: any[]) {
  return [...new Set(data.map((item) => item.component))]
}

// Get failure risk level based on probability
function getFailureRisk(probability: number) {
  if (probability < 0.3) return "Low"
  if (probability < 0.7) return "Medium"
  return "High"
}

// API functions for data management
export async function fetchComponentData() {
  try {
    // Use our new Supabase utility instead of createClient
    const supabase = await getSupabase()
    const { data, error } = await supabase.from("component_data").select("*").order("timestamp", { ascending: false })

    if (error) {
      console.error("Supabase error:", error)
      throw new Error(`Error fetching component data: ${error.message}`)
    }

    return data || []
  } catch (error) {
    console.error("Error fetching component data:", error)
    // Return mock data for development
    return getMockComponentData()
  }
}

// Add a function to get mock component data for development
function getMockComponentData() {
  return [
    { component: "Engine", parameter: "Oil Pressure", value: 55, timestamp: new Date().toISOString() },
    { component: "Engine", parameter: "Temperature", value: 90, timestamp: new Date().toISOString() },
    { component: "Engine", parameter: "Speed", value: 1600, timestamp: new Date().toISOString() },
    { component: "Drive", parameter: "Brake Control", value: 2.0, timestamp: new Date().toISOString() },
    { component: "Drive", parameter: "Pedal Sensor", value: 3.9, timestamp: new Date().toISOString() },
    { component: "Fuel", parameter: "Water in Fuel", value: 144, timestamp: new Date().toISOString() },
    { component: "Misc", parameter: "System Voltage", value: 14.2, timestamp: new Date().toISOString() },
    { component: "Misc", parameter: "Air Filter Pressure", value: 36, timestamp: new Date().toISOString() },
  ]
}

// Make sure this function is exported in lib/api.ts
export async function getThresholds() {
  try {
    const supabase = await getSupabase()
    const { data, error } = await supabase.from("thresholds").select("*")

    if (error) {
      console.error("Supabase error:", error)
      throw new Error(`Error fetching thresholds: ${error.message}`)
    }

    // Map from snake_case database columns to camelCase for application use
    return (data || []).map((item) => ({
      component: item.component,
      parameter: item.parameter,
      lowerLimit: item.lower_limit,
      upperLimit: item.upper_limit,
      // Calculate threshold as midpoint or based on some logic
      threshold: calculateThreshold(item.lower_limit, item.upper_limit, item.failure_probability),
      failureProbability: item.failure_probability,
    }))
  } catch (error) {
    console.error("Error fetching thresholds:", error)
    // Return default thresholds
    return getDefaultThresholds()
  }
}

export async function fetchThresholds() {
  try {
    // Use our new Supabase utility instead of createClient
    const supabase = await getSupabase()
    const { data, error } = await supabase.from("thresholds").select("*")

    if (error) {
      console.error("Supabase error:", error)
      throw new Error(`Error fetching thresholds: ${error.message}`)
    }

    // Map from snake_case database columns to camelCase for application use
    return (data || []).map((item) => ({
      component: item.component,
      parameter: item.parameter,
      lowerLimit: item.lower_limit,
      upperLimit: item.upper_limit,
      // Calculate threshold as midpoint or based on some logic
      threshold: calculateThreshold(item.lower_limit, item.upper_limit, item.failure_probability),
      failureProbability: item.failure_probability,
    }))
  } catch (error) {
    console.error("Error fetching thresholds:", error)
    // Return default thresholds
    return getDefaultThresholds()
  }
}

// Add a function to get default thresholds for development
function getDefaultThresholds() {
  return [
    {
      component: "Engine",
      parameter: "Oil Pressure",
      lowerLimit: 25,
      upperLimit: 65,
      threshold: 30,
      failureProbability: "High",
    },
    {
      component: "Engine",
      parameter: "Temperature",
      lowerLimit: 70,
      upperLimit: 105,
      threshold: 100,
      failureProbability: "High",
    },
    {
      component: "Engine",
      parameter: "Speed",
      lowerLimit: 800,
      upperLimit: 1800,
      threshold: 1700,
      failureProbability: "Medium",
    },
    {
      component: "Drive",
      parameter: "Brake Control",
      lowerLimit: 1.0,
      upperLimit: 8.0,
      threshold: 1.5,
      failureProbability: "High",
    },
    {
      component: "Drive",
      parameter: "Pedal Sensor",
      lowerLimit: 3.5,
      upperLimit: 5.0,
      threshold: 4.8,
      failureProbability: "Low",
    },
    {
      component: "Fuel",
      parameter: "Water in Fuel",
      lowerLimit: 70,
      upperLimit: 150,
      threshold: 140,
      failureProbability: "Medium",
    },
    {
      component: "Misc",
      parameter: "System Voltage",
      lowerLimit: 12,
      upperLimit: 15,
      threshold: 12.5,
      failureProbability: "High",
    },
    {
      component: "Misc",
      parameter: "Air Filter Pressure",
      lowerLimit: 25,
      upperLimit: 40,
      threshold: 35,
      failureProbability: "Low",
    },
  ]
}

// Helper function to calculate threshold based on limits and failure probability
function calculateThreshold(lowerLimit: number, upperLimit: number, failureProbability: string): number {
  // For high failure probability, set threshold closer to the limits
  // For medium/low, set it more towards the middle
  const range = upperLimit - lowerLimit

  if (failureProbability === "High") {
    // For high risk, set threshold at 20% of the range from either end
    return lowerLimit + range * 0.2
  } else if (failureProbability === "Medium") {
    // For medium risk, set threshold at 30% of the range
    return lowerLimit + range * 0.3
  } else {
    // For low risk, set threshold at 40% of the range
    return lowerLimit + range * 0.4
  }
}

export async function fetchPredictions() {
  try {
    // Use our new Supabase utility instead of createClient
    const supabase = await getSupabase()
    const { data, error } = await supabase.from("predictions").select("*").order("timestamp", { ascending: false })

    if (error) throw error

    return data || []
  } catch (error) {
    console.error("Error fetching predictions:", error)
    return []
  }
}

export async function uploadCSV(file: File) {
  const formData = new FormData()
  formData.append("file", file)

  try {
    const response = await fetch("/api/upload-csv", {
      method: "POST",
      body: formData,
    })

    if (!response.ok) {
      throw new Error("Failed to upload CSV")
    }

    return response.json()
  } catch (error) {
    console.error("Error uploading CSV:", error)
    throw error
  }
}

export async function runPrediction(config: any) {
  try {
    const response = await fetch("/api/run-prediction", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(config),
    })

    if (!response.ok) {
      throw new Error("Failed to run prediction")
    }

    return response.json()
  } catch (error) {
    console.error("Error running prediction:", error)
    throw error
  }
}

export async function exportData(type: string) {
  try {
    let url = `/api/export-data?type=${type}`

    if (type === "template") {
      // Generate template CSV
      const template =
        "Time,Component,Parameter,Value\n12-05-2022 02:05,Engine,Oil Pressure,55\n27-05-2022 06:25,Engine,Temperature,90\n28-06-2022 01:17,Drive,Brake Control,1.5"
      const blob = new Blob([template], { type: "text/csv" })
      url = URL.createObjectURL(blob)

      const a = document.createElement("a")
      a.href = url
      a.download = "template.csv"
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      return
    }

    const response = await fetch(url)

    if (!response.ok) {
      throw new Error("Failed to export data")
    }

    const blob = await response.blob()
    const downloadUrl = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = downloadUrl
    a.download = `${type}-data.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.URL.revokeObjectURL(downloadUrl)
  } catch (error) {
    console.error("Error exporting data:", error)
    throw error
  }
}

// Add this function to lib/api.ts
export async function updateThreshold(threshold: {
  component: string
  parameter: string
  lowerLimit: number
  upperLimit: number
  threshold: number
  failureProbability: string
}) {
  try {
    const response = await fetch("/api/update-threshold", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(threshold),
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || "Failed to update threshold")
    }

    return true
  } catch (error) {
    console.error("Error updating threshold:", error)
    throw error
  }
}

// Return mock data for initial state or when no data is available
function getMockDashboardData(): DashboardData {
  return {
    daysUntilFailure: 142,
    daysUntilFailureChange: 2.1,
    failureRisk: "Low",
    failureRiskChange: "Decreased from Medium",
    componentsMonitored: 6,
    activeAlerts: 3,
    alertsChange: -2,
    failureProbabilityData: generateFailureProbabilityData(0.1),
    componentInteractions: [
      { name: "Engine-Fuel", value: 30 },
      { name: "Engine-Drive", value: 25 },
      { name: "Fuel-Drive", value: 20 },
      { name: "Engine-Misc", value: 15 },
      { name: "Fuel-Misc", value: 10 },
    ],
    components: [
      {
        id: "engine",
        name: "Engine",
        health: 85,
        parameters: [
          {
            id: "oil-pressure",
            name: "Oil Pressure",
            value: 55,
            minValue: 25,
            maxValue: 65,
            threshold: 25,
            status: "Normal",
          },
          {
            id: "speed",
            name: "Speed",
            value: 1800,
            minValue: 789.78,
            maxValue: 1800,
            threshold: 1800,
            status: "Critical",
          },
          {
            id: "temperature",
            name: "Temperature",
            value: 90,
            minValue: 48.88,
            maxValue: 105,
            threshold: 48.88,
            status: "Normal",
          },
        ],
        lastMaintenance: "2025-03-05",
        nextMaintenance: "2025-04-12",
      },
      // Add more mock components as needed
    ],
    failurePredictions: [
      { component: "Engine", daysUntilFailure: 142 },
      { component: "Drive", daysUntilFailure: 180 },
      { component: "Fuel", daysUntilFailure: 210 },
      { component: "Misc", daysUntilFailure: 250 },
    ],
    alerts: [
      {
        id: "1",
        component: "Engine",
        parameter: "Speed",
        value: 1800,
        threshold: "789.78 - 1800",
        severity: "Medium",
        status: "Active",
        time: "Apr 8 at 11:56:27 PM",
      },
      // Add more mock alerts as needed
    ],
  }
}
