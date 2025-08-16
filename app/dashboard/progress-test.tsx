"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

export function ProgressTest() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Progress Component Test</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex justify-between">
            <span>Engine (85%)</span>
            <span>85%</span>
          </div>
          <Progress value={85} className="h-2" />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between">
            <span>Drive (88%)</span>
            <span>88%</span>
          </div>
          <Progress value={88} className="h-2" />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between">
            <span>Fuel (95%)</span>
            <span>95%</span>
          </div>
          <Progress value={95} className="h-2" />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between">
            <span>Misc (90%)</span>
            <span>90%</span>
          </div>
          <Progress value={90} className="h-2" />
        </div>
      </CardContent>
    </Card>
  )
}
