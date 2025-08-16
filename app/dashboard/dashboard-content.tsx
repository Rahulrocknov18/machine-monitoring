"use client"

import { useState, useEffect } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Overview } from "./overview"
import { Predictions } from "./predictions"
import { Alerts } from "./alerts"
import { fetchDashboardData } from "@/lib/api"
import type { DashboardData } from "@/lib/types"
import { FileUp, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function DashboardContent() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)
        const dashboardData = await fetchDashboardData()
        setData(dashboardData)
        setError(null)
      } catch (err: any) {
        console.error("Failed to load dashboard data:", err)
        setError(
          err?.message ||
            "Failed to load dashboard data. Please check your environment variables and database connection.",
        )
      } finally {
        setLoading(false)
      }
    }

    loadData()

    // Set up interval for real-time updates
    const intervalId = setInterval(loadData, 30000) // Update every 30 seconds

    return () => clearInterval(intervalId)
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (error) {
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

  if (!data || !data.components || data.components.length === 0) {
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Predicted Days Until Failure</CardTitle>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-4 w-4 text-muted-foreground"
            >
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.daysUntilFailure}</div>
            <p className="text-xs text-muted-foreground">
              {data.daysUntilFailureChange > 0 ? "+" : ""}
              {data.daysUntilFailureChange.toFixed(1)}% from last prediction
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Failure Risk</CardTitle>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-4 w-4 text-muted-foreground"
            >
              <path d="M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m5.66 0H14a2 2 0 0 1 2 2v3.34" />
              <path d="M3 7l9 6 9-6" />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.failureRisk}</div>
            <p className="text-xs text-muted-foreground">{data.failureRiskChange}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Components Monitored</CardTitle>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-4 w-4 text-muted-foreground"
            >
              <rect width="20" height="14" x="2" y="5" rx="2" />
              <path d="M2 10h20" />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.componentsMonitored}</div>
            <p className="text-xs text-muted-foreground">All components active</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              className="h-4 w-4 text-muted-foreground"
            >
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.activeAlerts}</div>
            <p className="text-xs text-muted-foreground">
              {data.alertsChange > 0 ? "+" : ""}
              {data.alertsChange} from last week
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="predictions">Predictions</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
        </TabsList>
        <TabsContent value="overview" className="space-y-4">
          <Overview />
        </TabsContent>
        <TabsContent value="predictions" className="space-y-4">
          <Predictions />
        </TabsContent>
        <TabsContent value="alerts" className="space-y-4">
          <Alerts />
        </TabsContent>
      </Tabs>
    </div>
  )
}
