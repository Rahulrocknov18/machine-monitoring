"use client"

import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import type { Component } from "@/lib/types"

interface ComponentStatusTableProps {
  components: Component[]
}

export function ComponentStatusTable({ components }: ComponentStatusTableProps) {
  return (
    <div className="space-y-4">
      {components.map((component) => (
        <div key={component.id} className="space-y-2">
          <div className="flex justify-between items-center">
            <div className="font-medium">{component.name}</div>
            <div className="flex items-center gap-2">
              <div>{component.health}%</div>
              <Badge variant={getHealthVariant(component.health)}>{getHealthStatus(component.health)}</Badge>
            </div>
          </div>
          <Progress value={component.health} className="h-2" />
        </div>
      ))}
    </div>
  )
}

function getHealthStatus(health: number): string {
  if (health < 30) return "Critical"
  if (health < 70) return "Warning"
  return "Healthy"
}

function getHealthVariant(health: number): "default" | "destructive" | "outline" {
  if (health < 30) return "destructive"
  if (health < 70) return "default"
  return "outline"
}
