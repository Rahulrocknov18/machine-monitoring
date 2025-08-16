"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { getAllComponents, type Component } from "@/lib/data/component-data"

export function ComponentStatus() {
  const [components, setComponents] = useState<Component[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 500))

        // Get data directly from our shared data service without modification
        const allComponents = getAllComponents()
        console.log("Component status data:", allComponents) // Add logging to debug
        setComponents(allComponents)
      } catch (error) {
        console.error("Error fetching component health data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // Function to determine the color based on health
  const getHealthColor = (health: number) => {
    if (health >= 90) return "rgb(22, 163, 74)" // green-600
    if (health >= 70) return "rgb(234, 179, 8)" // yellow-500
    return "rgb(220, 38, 38)" // red-600
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Component Status</CardTitle>
          <CardDescription>Current health status of all components</CardDescription>
        </CardHeader>
        <CardContent>
          <p>Loading component status...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Component Status</CardTitle>
        <CardDescription>Current health status of all components</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {components.map((component) => (
          <div key={component.name} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="font-medium">{component.name}</div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{component.health}%</span>
                <Badge
                  variant={
                    component.status === "Healthy"
                      ? "outline"
                      : component.status === "Warning"
                        ? "default"
                        : "destructive"
                  }
                >
                  {component.status}
                </Badge>
              </div>
            </div>
            <Progress
              value={component.health}
              className="h-2"
              style={
                {
                  "--progress-foreground": getHealthColor(component.health),
                } as React.CSSProperties
              }
            />
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
