"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AlertCircle, AlertTriangle, CheckCircle, RefreshCw } from "lucide-react"
import ComponentChart from "./component-chart"
import PredictionChart from "./prediction-chart"
import FailureProbabilityChart from "./failure-probability-chart"
import StatusTable from "./status-table"
import { fetchLatestData } from "@/lib/data-service"
import type { ComponentData, PredictionData, ThresholdData } from "@/lib/types"

export default function Dashboard() {
  const [componentData, setComponentData] = useState<ComponentData[]>([])
  const [predictions, setPredictions] = useState<PredictionData[]>([])
  const [thresholds, setThresholds] = useState<ThresholdData[]>([])
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())
  const [loading, setLoading] = useState<boolean>(true)
  const [failureProbability, setFailureProbability] = useState<number>(0)
  const [daysToFailure, setDaysToFailure] = useState<number | null>(null)
  const [refreshing, setRefreshing] = useState<boolean>(false)

  // Fetch data on component mount and every 10 seconds
  useEffect(() => {
    const fetchData = async () => {
      try {
        setRefreshing(true)
        const { data, predictions, thresholds, failureProbability, daysToFailure } = await fetchLatestData()
        setComponentData(data)
        setPredictions(predictions)
        setThresholds(thresholds)
        setFailureProbability(failureProbability)
        setDaysToFailure(daysToFailure)
        setLastUpdated(new Date())
        setLoading(false)
      } catch (error) {
        console.error("Error fetching data:", error)
      } finally {
        setRefreshing(false)
      }
    }

    // Initial fetch
    fetchData()

    // Set up interval for real-time updates
    const intervalId = setInterval(fetchData, 10000) // 10 seconds

    // Clean up interval on component unmount
    return () => clearInterval(intervalId)
  }, [])

  const handleManualRefresh = async () => {
    setRefreshing(true)
    const { data, predictions, thresholds, failureProbability, daysToFailure } = await fetchLatestData()
    setComponentData(data)
    setPredictions(predictions)
    setThresholds(thresholds)
    setFailureProbability(failureProbability)
    setDaysToFailure(daysToFailure)
    setLastUpdated(new Date())
    setRefreshing(false)
  }

  // Group data by component
  const engineData = componentData.filter((item) => item.component === "Engine")
  const driveData = componentData.filter((item) => item.component === "Drive")
  const fuelData = componentData.filter((item) => item.component === "Fuel")
  const miscData = componentData.filter((item) => item.component === "Misc")

  // Determine system status
  let systemStatus = "Healthy"
  let statusColor = "bg-green-500"
  let StatusIcon = CheckCircle

  if (failureProbability > 0.7) {
    systemStatus = "Critical"
    statusColor = "bg-red-500"
    StatusIcon = AlertCircle
  } else if (failureProbability > 0.3) {
    systemStatus = "Warning"
    statusColor = "bg-yellow-500"
    StatusIcon = AlertTriangle
  }

  if (loading) {
    return <div>Loading dashboard data...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${statusColor}`}></div>
          <h2 className="text-xl font-semibold">System Status: {systemStatus}</h2>
          <Badge variant={systemStatus === "Healthy" ? "outline" : "destructive"}>
            {daysToFailure !== null ? `Estimated failure: ${daysToFailure} days` : "No failure predicted"}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <p className="text-sm text-gray-500">Last updated: {lastUpdated.toLocaleTimeString()}</p>
          <Button size="sm" variant="outline" onClick={handleManualRefresh} disabled={refreshing}>
            <RefreshCw className={`h-4 w-4 mr-1 ${refreshing ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {failureProbability > 0.5 && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Warning: High Failure Probability</AlertTitle>
          <AlertDescription>
            The system has detected a {(failureProbability * 100).toFixed(1)}% probability of failure within the next{" "}
            {daysToFailure} days. Immediate maintenance is recommended.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Failure Probability</CardTitle>
            <CardDescription>Current risk assessment based on ML predictions</CardDescription>
          </CardHeader>
          <CardContent>
            <FailureProbabilityChart failureProbability={failureProbability} daysToFailure={daysToFailure} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Prediction Trends</CardTitle>
            <CardDescription>ML model predictions for critical parameters</CardDescription>
          </CardHeader>
          <CardContent>
            <PredictionChart predictions={predictions} thresholds={thresholds} />
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="engine">
        <TabsList className="grid grid-cols-4 mb-4">
          <TabsTrigger value="engine">Engine</TabsTrigger>
          <TabsTrigger value="drive">Drive</TabsTrigger>
          <TabsTrigger value="fuel">Fuel</TabsTrigger>
          <TabsTrigger value="misc">Misc</TabsTrigger>
        </TabsList>

        <TabsContent value="engine">
          <ComponentChart
            data={engineData}
            title="Engine Parameters"
            thresholds={thresholds.filter((t) => t.component === "Engine")}
          />
          <div className="mt-4">
            <StatusTable data={engineData} thresholds={thresholds.filter((t) => t.component === "Engine")} />
          </div>
        </TabsContent>

        <TabsContent value="drive">
          <ComponentChart
            data={driveData}
            title="Drive Parameters"
            thresholds={thresholds.filter((t) => t.component === "Drive")}
          />
          <div className="mt-4">
            <StatusTable data={driveData} thresholds={thresholds.filter((t) => t.component === "Drive")} />
          </div>
        </TabsContent>

        <TabsContent value="fuel">
          <ComponentChart
            data={fuelData}
            title="Fuel Parameters"
            thresholds={thresholds.filter((t) => t.component === "Fuel")}
          />
          <div className="mt-4">
            <StatusTable data={fuelData} thresholds={thresholds.filter((t) => t.component === "Fuel")} />
          </div>
        </TabsContent>

        <TabsContent value="misc">
          <ComponentChart
            data={miscData}
            title="Misc Parameters"
            thresholds={thresholds.filter((t) => t.component === "Misc")}
          />
          <div className="mt-4">
            <StatusTable data={miscData} thresholds={thresholds.filter((t) => t.component === "Misc")} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
