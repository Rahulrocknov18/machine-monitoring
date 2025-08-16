import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
} from "recharts"
import { AlertTriangle, CheckCircle, Clock } from "lucide-react"

// Helper function to process component data for charts
const processComponentData = (componentData: any[]) => {
  if (!componentData || !Array.isArray(componentData) || componentData.length === 0) {
    return []
  }

  // Group by component and parameter
  const groupedData: Record<string, Record<string, any[]>> = {}

  componentData.forEach((item) => {
    if (!groupedData[item.component]) {
      groupedData[item.component] = {}
    }

    if (!groupedData[item.component][item.parameter]) {
      groupedData[item.component][item.parameter] = []
    }

    groupedData[item.component][item.parameter].push({
      timestamp: new Date(item.timestamp).toLocaleString(),
      value: item.value,
    })
  })

  // Create chart data for each component and parameter
  const chartData: Record<string, any[]> = {}

  Object.keys(groupedData).forEach((component) => {
    chartData[component] = []

    // Get the most recent 50 readings for each parameter
    Object.keys(groupedData[component]).forEach((parameter) => {
      const sortedData = groupedData[component][parameter]
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
        .slice(0, 50)
        .reverse()

      chartData[component].push({
        parameter,
        data: sortedData,
      })
    })
  })

  return chartData
}

// Helper function to process predictions data
const processFailureProbabilityData = (predictions: any[]) => {
  if (!predictions || !Array.isArray(predictions) || predictions.length === 0) {
    return []
  }

  // Group by component
  const groupedData: Record<string, any[]> = {}

  predictions.forEach((item) => {
    if (!groupedData[item.component]) {
      groupedData[item.component] = []
    }

    groupedData[item.component].push({
      timestamp: new Date(item.timestamp).toLocaleString(),
      probability: item.failure_probability,
    })
  })

  // Create chart data for each component
  const chartData: any[] = []

  Object.keys(groupedData).forEach((component) => {
    // Get the most recent 20 predictions
    const sortedData = groupedData[component]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 20)
      .reverse()

    chartData.push({
      component,
      data: sortedData,
    })
  })

  return chartData
}

// Helper function to process alerts data
const processAlertsData = (alerts: any[]) => {
  if (!alerts || !Array.isArray(alerts) || alerts.length === 0) {
    return { byComponent: [], byStatus: [] }
  }

  // Count alerts by component
  const byComponent: Record<string, number> = {}
  // Count alerts by status
  const byStatus: Record<string, number> = {}

  alerts.forEach((alert) => {
    // By component
    if (!byComponent[alert.component]) {
      byComponent[alert.component] = 0
    }
    byComponent[alert.component]++

    // By status
    if (!byStatus[alert.status]) {
      byStatus[alert.status] = 0
    }
    byStatus[alert.status]++
  })

  // Convert to chart data
  const byComponentData = Object.keys(byComponent).map((component) => ({
    name: component,
    value: byComponent[component],
  }))

  const byStatusData = Object.keys(byStatus).map((status) => ({
    name: status,
    value: byStatus[status],
  }))

  return {
    byComponent: byComponentData,
    byStatus: byStatusData,
  }
}

export function Overview({ data }: { data: any }) {
  // Process the data for charts
  const componentChartData = processComponentData(data.componentData)
  const failureProbabilityData = processFailureProbabilityData(data.predictions)
  const alertsData = processAlertsData(data.alerts)

  // Get unique components
  const components = Object.keys(componentChartData)

  // Calculate summary metrics
  const activeAlerts = data.alerts ? data.alerts.filter((a: any) => a.status !== "Resolved").length : 0
  const componentsMonitored = components.length

  // Get the latest prediction for each component
  const latestPredictions: Record<string, number> = {}
  if (data.predictions && Array.isArray(data.predictions)) {
    data.predictions.forEach((pred: any) => {
      if (
        !latestPredictions[pred.component] ||
        new Date(pred.timestamp) > new Date(latestPredictions[pred.component].timestamp)
      ) {
        latestPredictions[pred.component] = pred
      }
    })
  }

  // Calculate average failure probability
  const avgFailureProbability =
    Object.values(latestPredictions).length > 0
      ? Object.values(latestPredictions).reduce((sum: number, pred: any) => sum + pred.failure_probability, 0) /
        Object.values(latestPredictions).length
      : 0

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
            <div className="text-2xl font-bold">{componentsMonitored}</div>
            <p className="text-xs text-muted-foreground">All components active</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeAlerts}</div>
            <p className="text-xs text-muted-foreground">Requires attention</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Failure Risk</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(avgFailureProbability * 100).toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Based on latest predictions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Data Points</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.componentData ? data.componentData.length : 0}</div>
            <p className="text-xs text-muted-foreground">Total sensor readings</p>
          </CardContent>
        </Card>
      </div>

      {components.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Component Performance</CardTitle>
            <CardDescription>Recent sensor readings for key components</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue={components[0]}>
              <TabsList className="grid grid-cols-2 md:grid-cols-4 lg:flex">
                {components.map((component) => (
                  <TabsTrigger key={component} value={component}>
                    {component}
                  </TabsTrigger>
                ))}
              </TabsList>

              {components.map((component) => (
                <TabsContent key={component} value={component} className="space-y-4">
                  {componentChartData[component].map((paramData, index) => (
                    <div key={index} className="space-y-2">
                      <h4 className="text-sm font-medium">{paramData.parameter}</h4>
                      <div className="h-[200px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={paramData.data}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis
                              dataKey="timestamp"
                              tick={{ fontSize: 12 }}
                              tickFormatter={(value) => {
                                const date = new Date(value)
                                return `${date.getHours()}:${date.getMinutes().toString().padStart(2, "0")}`
                              }}
                            />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Line
                              type="monotone"
                              dataKey="value"
                              stroke="#8884d8"
                              activeDot={{ r: 8 }}
                              name={paramData.parameter}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  ))}
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      )}

      {failureProbabilityData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Failure Probability Trends</CardTitle>
            <CardDescription>Historical failure probability predictions</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue={failureProbabilityData[0]?.component || ""}>
              <TabsList className="grid grid-cols-2 md:grid-cols-4 lg:flex">
                {failureProbabilityData.map((item) => (
                  <TabsTrigger key={item.component} value={item.component}>
                    {item.component}
                  </TabsTrigger>
                ))}
              </TabsList>

              {failureProbabilityData.map((item) => (
                <TabsContent key={item.component} value={item.component}>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={item.data}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                          dataKey="timestamp"
                          tick={{ fontSize: 12 }}
                          tickFormatter={(value) => {
                            const date = new Date(value)
                            return `${date.getMonth() + 1}/${date.getDate()}`
                          }}
                        />
                        <YAxis domain={[0, 1]} tickFormatter={(value) => `${(value * 100).toFixed(0)}%`} />
                        <Tooltip formatter={(value: any) => [`${(value * 100).toFixed(2)}%`, "Failure Probability"]} />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="probability"
                          stroke="#ff7300"
                          activeDot={{ r: 8 }}
                          name="Failure Probability"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      )}

      {alertsData.byComponent.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Alerts by Component</CardTitle>
              <CardDescription>Distribution of alerts across components</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={alertsData.byComponent}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" fill="#8884d8" name="Alerts" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Alerts by Status</CardTitle>
              <CardDescription>Current status of all alerts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={alertsData.byStatus}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" fill="#82ca9d" name="Count" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
