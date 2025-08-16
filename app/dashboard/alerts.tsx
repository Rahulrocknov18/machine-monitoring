"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { getAllComponents } from "@/lib/data/component-data"

interface Alert {
  id: string
  component: string
  parameter: string
  value: number
  threshold: string
  severity: "Low" | "Medium" | "High"
  status: "Active" | "Resolved"
  time: string
}

export function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAlerts = async () => {
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 500))

        // Generate alerts based on component data
        const components = getAllComponents()
        const generatedAlerts: Alert[] = []

        components.forEach((component) => {
          component.parameters.forEach((param) => {
            if (param.status === "Warning" || param.status === "Critical") {
              generatedAlerts.push({
                id: `${component.name}-${param.name}-${Date.now()}`,
                component: component.name,
                parameter: param.name,
                value: param.value,
                threshold: `${param.minValue}-${param.maxValue}`,
                severity: param.status === "Critical" ? "High" : "Medium",
                status: "Active",
                time: new Date().toLocaleString(),
              })
            }
          })
        })

        setAlerts(generatedAlerts)
      } catch (error) {
        console.error("Error fetching alerts:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchAlerts()
  }, [])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Alert History</CardTitle>
          <CardDescription>Historical record of all component alerts</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Alert History</CardTitle>
        <CardDescription>Historical record of all component alerts</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Component</TableHead>
              <TableHead>Parameter</TableHead>
              <TableHead>Value</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Time</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {alerts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center">
                  No alerts found
                </TableCell>
              </TableRow>
            ) : (
              alerts.map((alert) => (
                <TableRow key={alert.id}>
                  <TableCell className="font-medium">{alert.component}</TableCell>
                  <TableCell>{alert.parameter}</TableCell>
                  <TableCell>
                    {alert.value} (Threshold: {alert.threshold})
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        alert.severity === "High" ? "destructive" : alert.severity === "Medium" ? "default" : "outline"
                      }
                    >
                      {alert.severity}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={alert.status === "Active" ? "destructive" : "outline"}>{alert.status}</Badge>
                  </TableCell>
                  <TableCell>{alert.time}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
