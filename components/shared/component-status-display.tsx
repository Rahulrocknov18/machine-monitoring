"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { getAllComponents } from "@/lib/data/component-data"
import { useState } from "react"

export function ComponentStatusDisplay() {
  // Get the component data directly from the data service
  const [components, setComponents] = useState(getAllComponents())

  // Function to determine the badge variant based on status
  const getStatusVariant = (status: string): "default" | "destructive" | "outline" => {
    if (status === "Critical") return "destructive"
    if (status === "Warning") return "default"
    return "outline"
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Component Status</CardTitle>
        <CardDescription>Current health status of all components</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {components.map((component) => (
          <div key={component.name} className="space-y-2 mb-4">
            <div className="flex items-center justify-between">
              <div className="font-medium">{component.name}</div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{component.health}%</span>
                <Badge variant={getStatusVariant(component.status)}>{component.status}</Badge>
              </div>
            </div>
            {/* Use a div with background instead of Progress component */}
            <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full" style={{ width: `${component.health}%` }}></div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
