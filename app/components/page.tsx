"use client"

import { TooltipProvider } from "@/components/ui/tooltip"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Settings } from "lucide-react"
import { Line, LineChart, XAxis, YAxis, ResponsiveContainer } from "@/components/ui/chart"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/components/ui/use-toast"
import { updateThreshold } from "@/lib/api"
import { getAllComponents, type Component, type ComponentParameter } from "@/lib/data/component-data"
// Remove the import for ComponentStatusDisplay
// Remove: import { ComponentStatusDisplay } from "@/components/shared/component-status-display"

export default function ComponentsPage() {
  const [components, setComponents] = useState<Component[]>([])
  const [selectedComponent, setSelectedComponent] = useState<Component | null>(null)
  const [configureDialogOpen, setConfigureDialogOpen] = useState(false)
  const [selectedComponentId, setSelectedComponentId] = useState("")
  const [selectedParameterId, setSelectedParameterId] = useState("")
  const [lowerLimit, setLowerLimit] = useState("")
  const [upperLimit, setUpperLimit] = useState("")
  const [threshold, setThreshold] = useState("")
  const [failureProbability, setFailureProbability] = useState("medium")
  const [loading, setLoading] = useState(true)
  const [availableParameters, setAvailableParameters] = useState<ComponentParameter[]>([])

  // Load component data and thresholds
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)

        // Get component data from our shared data service
        const allComponents = getAllComponents()
        setComponents(allComponents)

        if (allComponents.length > 0) {
          setSelectedComponent(allComponents[0])
          setSelectedComponentId(allComponents[0].name.toLowerCase().replace(/\s+/g, "-"))

          if (allComponents[0].parameters.length > 0) {
            setAvailableParameters(allComponents[0].parameters)
            const firstParam = allComponents[0].parameters[0]
            setSelectedParameterId(firstParam.name.toLowerCase().replace(/\s+/g, "-"))
            setLowerLimit(firstParam.minValue.toString())
            setUpperLimit(firstParam.maxValue.toString())
            setThreshold(firstParam.threshold.toString())
            setFailureProbability("medium")
          }
        }
      } catch (error) {
        console.error("Error loading component data:", error)
        toast({
          title: "Error",
          description: "Failed to load component data",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  // Update parameter when component changes
  const handleComponentChange = (componentId: string) => {
    setSelectedComponentId(componentId)

    // Find the component
    const component = components.find((c) => c.name.toLowerCase().replace(/\s+/g, "-") === componentId)

    if (component && component.parameters.length > 0) {
      setAvailableParameters(component.parameters)
      // Set the first parameter as default
      const firstParam = component.parameters[0]
      setSelectedParameterId(firstParam.name.toLowerCase().replace(/\s+/g, "-"))
      setLowerLimit(firstParam.minValue.toString())
      setUpperLimit(firstParam.maxValue.toString())
      setThreshold(firstParam.threshold.toString())
      setFailureProbability("medium")
    }
  }

  // Update parameter details when parameter changes
  const handleParameterChange = (parameterId: string) => {
    setSelectedParameterId(parameterId)

    // Update limits based on the selected parameter
    const component = components.find((c) => c.name.toLowerCase().replace(/\s+/g, "-") === selectedComponentId)
    if (component) {
      const param = component.parameters.find((p) => p.name.toLowerCase().replace(/\s+/g, "-") === parameterId)
      if (param) {
        setLowerLimit(param.minValue.toString())
        setUpperLimit(param.maxValue.toString())
        setThreshold(param.threshold.toString())
        setFailureProbability("medium")
      }
    }
  }

  const handleSaveThresholds = async () => {
    try {
      // Find the component and parameter
      const component = components.find((c) => c.name.toLowerCase().replace(/\s+/g, "-") === selectedComponentId)
      if (!component) {
        toast({
          title: "Error",
          description: "Selected component not found",
          variant: "destructive",
        })
        return
      }

      const param = component.parameters.find((p) => p.name.toLowerCase().replace(/\s+/g, "-") === selectedParameterId)
      if (!param) {
        toast({
          title: "Error",
          description: "Selected parameter not found",
          variant: "destructive",
        })
        return
      }

      // Update threshold in the database - note we're not sending the threshold value
      await updateThreshold({
        component: component.name,
        parameter: param.name,
        lowerLimit: Number.parseFloat(lowerLimit),
        upperLimit: Number.parseFloat(upperLimit),
        threshold: Number.parseFloat(threshold), // This won't be stored but is used locally
        failureProbability: failureProbability,
      })

      // Update local state
      const updatedComponents = components.map((c) => {
        if (c.name.toLowerCase().replace(/\s+/g, "-") === selectedComponentId) {
          return {
            ...c,
            parameters: c.parameters.map((p) => {
              if (p.name.toLowerCase().replace(/\s+/g, "-") === selectedParameterId) {
                return {
                  ...p,
                  minValue: Number.parseFloat(lowerLimit),
                  maxValue: Number.parseFloat(upperLimit),
                  threshold: Number.parseFloat(threshold),
                }
              }
              return p
            }),
          }
        }
        return c
      })

      // Recalculate health for all components
      const recalculatedComponents = updatedComponents.map((component) => {
        // Calculate parameter statuses
        const updatedParameters = component.parameters.map((param) => {
          let status = "Normal" as "Normal" | "Warning" | "Critical"

          // Check if value is outside min/max limits
          if (param.value < param.minValue || param.value > param.maxValue) {
            status = "Critical"
          }
          // Check if value is approaching threshold
          else if (
            // For upper thresholds (threshold is closer to max)
            (param.threshold > (param.minValue + param.maxValue) / 2 && param.value > param.threshold) ||
            // For lower thresholds (threshold is closer to min)
            (param.threshold <= (param.minValue + param.maxValue) / 2 && param.value < param.threshold)
          ) {
            status = "Warning"
          }

          return {
            ...param,
            status,
          }
        })

        // Calculate health based on parameter statuses
        const parameterHealths = updatedParameters.map((param) => {
          if (param.status === "Critical") {
            return 0 // Critical parameter - contributes 0% to health
          } else if (param.status === "Warning") {
            return 50 // Warning parameter - contributes 50% to health
          } else {
            return 100 // Normal parameter - contributes 100% to health
          }
        })

        // Calculate overall health as average of parameter healths
        const health =
          parameterHealths.length > 0
            ? Math.round(
                parameterHealths.reduce((sum: number, health: number) => sum + health, 0) / parameterHealths.length,
              )
            : 100

        // Determine status based on health
        let status: "Healthy" | "Warning" | "Critical" = "Healthy"
        if (health < 30) {
          status = "Critical"
        } else if (health < 70) {
          status = "Warning"
        }

        return {
          ...component,
          parameters: updatedParameters,
          health,
          status,
        }
      })

      setComponents(recalculatedComponents)

      // Update selected component
      const updatedSelectedComponent = recalculatedComponents.find((c) => c.name === selectedComponent?.name)
      if (updatedSelectedComponent) {
        setSelectedComponent(updatedSelectedComponent)
      }

      toast({
        title: "Thresholds updated",
        description: `Updated thresholds for ${component.name} - ${param.name}`,
      })

      setConfigureDialogOpen(false)
    } catch (error) {
      console.error("Error saving thresholds:", error)
      toast({
        title: "Error",
        description: "Failed to save thresholds",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (components.length === 0 || !selectedComponent) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <h3 className="text-xl font-medium">No component data available</h3>
        <p className="text-muted-foreground text-center max-w-md">
          Upload component data to see your components. You can upload CSV files with component readings.
        </p>
        <Button onClick={() => (window.location.href = "/data")}>Upload Data</Button>
      </div>
    )
  }

  return (
    <TooltipProvider>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Components</h1>
            <p className="text-muted-foreground">Monitor and manage individual components</p>
          </div>
          <Button variant="outline" onClick={() => setConfigureDialogOpen(true)}>
            <Settings className="mr-2 h-4 w-4" />
            Configure
          </Button>
        </div>

        <Dialog open={configureDialogOpen} onOpenChange={setConfigureDialogOpen}>
          <DialogContent className="sm:max-w-[525px]">
            <DialogHeader>
              <DialogTitle>Configure Component Thresholds</DialogTitle>
              <DialogDescription>Adjust threshold values for component parameters.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="component" className="text-right">
                  Component
                </Label>
                <Select value={selectedComponentId} onValueChange={handleComponentChange}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select component" />
                  </SelectTrigger>
                  <SelectContent>
                    {components.map((component) => (
                      <SelectItem key={component.name} value={component.name.toLowerCase().replace(/\s+/g, "-")}>
                        {component.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="parameter" className="text-right">
                  Parameter
                </Label>
                <Select value={selectedParameterId} onValueChange={handleParameterChange}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select parameter" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableParameters.map((param) => (
                      <SelectItem key={param.name} value={param.name.toLowerCase().replace(/\s+/g, "-")}>
                        {param.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="lower-limit" className="text-right">
                  Lower Limit
                </Label>
                <Input
                  id="lower-limit"
                  value={lowerLimit}
                  onChange={(e) => setLowerLimit(e.target.value)}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="upper-limit" className="text-right">
                  Upper Limit
                </Label>
                <Input
                  id="upper-limit"
                  value={upperLimit}
                  onChange={(e) => setUpperLimit(e.target.value)}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="threshold" className="text-right">
                  Threshold
                </Label>
                <Input
                  id="threshold"
                  value={threshold}
                  onChange={(e) => setThreshold(e.target.value)}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="failure-probability" className="text-right">
                  Failure Probability
                </Label>
                <Select value={failureProbability} onValueChange={setFailureProbability}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select probability" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" onClick={handleSaveThresholds}>
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle>Component List</CardTitle>
              <CardDescription>Select a component to view details</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-1">
                {components.map((component) => (
                  <button
                    key={component.name}
                    className={`w-full flex justify-between items-center p-3 text-left hover:bg-muted/50 ${
                      selectedComponent.name === component.name ? "bg-muted" : ""
                    }`}
                    onClick={() => setSelectedComponent(component)}
                  >
                    <div>
                      <div className="font-medium">{component.name}</div>
                      <div className="text-sm text-muted-foreground">{component.parameters.length} parameters</div>
                    </div>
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
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="md:col-span-3 space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div>
                  <CardTitle>
                    {selectedComponent.name}
                    <Badge
                      className="ml-2"
                      variant={
                        selectedComponent.status === "Healthy"
                          ? "outline"
                          : selectedComponent.status === "Warning"
                            ? "default"
                            : "destructive"
                      }
                    >
                      {selectedComponent.status}
                    </Badge>
                  </CardTitle>
                  <CardDescription>Component health and status</CardDescription>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Health</span>
                      <span className="text-sm text-muted-foreground">{selectedComponent.health}%</span>
                    </div>
                    {/* Use a div with background instead of Progress component */}
                    <div className="h-2 w-full bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${selectedComponent.health}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Tabs defaultValue="parameters">
              <TabsList>
                <TabsTrigger value="parameters">Parameters & Thresholds</TabsTrigger>
                <TabsTrigger value="performance">Performance Metrics</TabsTrigger>
              </TabsList>
              <TabsContent value="parameters">
                <Card>
                  <CardHeader>
                    <CardTitle>Parameters & Thresholds</CardTitle>
                    <CardDescription>Monitored parameters and their threshold values</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Parameter</TableHead>
                          <TableHead>Current Value</TableHead>
                          <TableHead>Threshold</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {selectedComponent.parameters.map((param) => (
                          <TableRow key={param.name}>
                            <TableCell className="font-medium">{param.name}</TableCell>
                            <TableCell>
                              {param.value} {param.unit}
                            </TableCell>
                            <TableCell>
                              {param.minValue}-{param.maxValue}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant={
                                  param.status === "Critical"
                                    ? "destructive"
                                    : param.status === "Warning"
                                      ? "default"
                                      : "outline"
                                }
                              >
                                {param.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </TabsContent>
              <TabsContent value="performance">
                <Card>
                  <CardHeader>
                    <CardTitle>Performance Metrics</CardTitle>
                    <CardDescription>Historical data for {selectedComponent.name}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={[
                            { date: "May 2022", value: 44.5 },
                            { date: "Jun 2022", value: 47.2 },
                            { date: "Jul 2022", value: 49.8 },
                            { date: "Aug 2022", value: 51.3 },
                            { date: "Sep 2022", value: 52.7 },
                            { date: "Oct 2022", value: 53.9 },
                            { date: "Nov 2022", value: 54.5 },
                          ]}
                        >
                          <XAxis dataKey="date" />
                          <YAxis />
                          <Line
                            type="monotone"
                            dataKey="value"
                            stroke="#2563eb"
                            strokeWidth={2}
                            dot={true}
                            name={`${selectedComponent.name} Performance`}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        {/* Use the shared component status display */}
        {/* Remove the ComponentStatusDisplay component at the bottom of the return statement */}
        {/* Remove: <ComponentStatusDisplay /> */}
      </div>
    </TooltipProvider>
  )
}
