"use client"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Overview } from "./overview"
import { Predictions } from "./predictions"
import { Alerts } from "./alerts"
import { DashboardHeader } from "./dashboard-header"
import { DashboardShell } from "./dashboard-shell"

export default function DashboardPage() {
  return (
    <DashboardShell>
      <DashboardHeader
        heading="Predictive Maintenance Dashboard"
        description="Monitor machine health and predict failures."
        action={
          <Button variant="default" size="sm" className="h-9" asChild>
            <a href="/predictions/new">Run New Prediction</a>
          </Button>
        }
      />

      <Tabs defaultValue="overview" className="space-y-4">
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
    </DashboardShell>
  )
}
