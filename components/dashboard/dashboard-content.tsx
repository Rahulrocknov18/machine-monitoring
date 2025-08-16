"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Overview } from "./overview"
import { PredictionsTab } from "./predictions-tab"
import { AlertsTab } from "./alerts-tab"
import { FileUp, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { getComponentData, getPredictions, getThresholds } from "@/lib/api"
import { generateAlertsFromComponentData } from "@/lib/alert-generator"

export default function DashboardContent() {
  const [data, setData] = useState<any | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [generatedAlerts, setGeneratedAlerts] = useState<any[]>([])

  const fetchData = async () => {
    setLoading(true)
    try {
      // Try to get data from localStorage first for immediate display
      const cachedData = localStorage.getItem("dashboardData")
      if (cachedData) {
        const parsedData = JSON.parse(cachedData)
        setData(parsedData)

        // If we have cached thresholds and component data, generate alerts
        if (parsedData.componentData && parsedData.thresholds) {
          const alerts = generateAlertsFromComponentData(parsedData.componentData, parsedData.thresholds)
          setGeneratedAlerts(alerts)
        }

        setLoading(false)
      }

      // Fetch fresh data in the background
      const [componentData, predictions, thresholds] = await Promise.all([
        getComponentData(undefined, 1000),
        getPredictions(),
        getThresholds(), // We need to fetch thresholds to generate alerts
      ])

      // Generate alerts from component data and thresholds
      const alerts = generateAlertsFromComponentData(componentData, thresholds)
      setGeneratedAlerts(alerts)

      // Process and set the data
      const newData = {
        componentData,
        predictions,
        thresholds,
        alerts, // Include the generated alerts in the data
      }

      // Store in localStorage for persistence
      localStorage.setItem("dashboardData", JSON.stringify(newData))
      setData(newData)
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
      // If we already set data from cache, don't show error
      if (!data) {
        setError("Failed to fetch dashboard data. Please try again later.")

        // Try to use cached data if available
        const cachedData = localStorage.getItem("dashboardData")
        if (cachedData) {
          setData(JSON.parse(cachedData))
        }
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()

    // Set up interval for real-time updates
    const intervalId = setInterval(async () => {
      try {
        fetchData()
      } catch (error) {
        console.error("Background refresh failed:", error)
        // Don't update error state as we already have data to display
      }
    }, 30000) // Update every 30 seconds

    return () => clearInterval(intervalId)
  }, [])

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (error && !data) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <AlertTriangle className="h-16 w-16 text-destructive" />
        <div className="text-destructive text-lg font-medium">Error</div>
        <div className="text-muted-foreground text-center max-w-md">{error}</div>
        <div className="text-sm text-muted-foreground text-center max-w-md">
          Please check your environment variables and database connection.
        </div>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    )
  }

  if (!data || !data.componentData || data.componentData.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <FileUp className="h-16 w-16 text-muted-foreground" />
        <h3 className="text-xl font-medium">No data available</h3>
        <p className="text-muted-foreground text-center max-w-md">
          Upload component data to see your dashboard. You can upload CSV files with component readings.
        </p>
        <Link href="/data">
          <Button>Upload Data</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="predictions">Predictions</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="space-y-4">
          <Overview data={data} />
        </TabsContent>
        <TabsContent value="predictions" className="space-y-4">
          <PredictionsTab data={data} />
        </TabsContent>
        <TabsContent value="alerts" className="space-y-4">
          <AlertsTab alerts={generatedAlerts} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
