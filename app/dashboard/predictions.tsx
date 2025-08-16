"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "@/components/ui/chart"
import { getAllComponents } from "@/lib/data/component-data"

export function Predictions() {
  const [failurePredictions, setFailurePredictions] = useState<{ component: string; daysUntilFailure: number }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 500))

        // Generate failure predictions based on component data
        const components = getAllComponents()
        const predictions = components.map((component) => {
          // Calculate days until failure based on component health
          // This is a simplified calculation for demo purposes
          const daysUntilFailure = Math.round((component.health / 100) * 365)

          return {
            component: component.name,
            daysUntilFailure,
          }
        })

        setFailurePredictions(predictions)
      } catch (error) {
        console.error("Error fetching prediction data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Failure Predictions</CardTitle>
          <CardDescription>Machine learning model predictions for component failures</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Failure Predictions</CardTitle>
        <CardDescription>Machine learning model predictions for component failures</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={failurePredictions}>
              <XAxis dataKey="component" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                label={{ value: "Days", angle: -90, position: "insideLeft" }}
              />
              <Bar dataKey="daysUntilFailure" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
