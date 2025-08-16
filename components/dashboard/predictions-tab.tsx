import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"

// Helper function to process predictions data
const processPredictionsData = (predictions: any[]) => {
  if (!predictions || !Array.isArray(predictions) || predictions.length === 0) {
    return { byComponent: [], byProbability: [], timeline: [] }
  }

  // Group by component
  const byComponent: Record<string, number> = {}
  const probabilityRanges: Record<string, number> = {
    "0-20%": 0,
    "21-40%": 0,
    "41-60%": 0,
    "61-80%": 0,
    "81-100%": 0,
  }

  // Get the most recent prediction for each component
  const latestPredictions: Record<string, any> = {}
  const timelineData: any[] = []

  predictions.forEach((pred) => {
    // For component grouping
    if (!byComponent[pred.component]) {
      byComponent[pred.component] = 0
    }
    byComponent[pred.component]++

    // For probability ranges
    const probability = pred.failure_probability * 100
    if (probability <= 20) probabilityRanges["0-20%"]++
    else if (probability <= 40) probabilityRanges["21-40%"]++
    else if (probability <= 60) probabilityRanges["41-60%"]++
    else if (probability <= 80) probabilityRanges["61-80%"]++
    else probabilityRanges["81-100%"]++

    // For latest predictions
    if (
      !latestPredictions[pred.component] ||
      new Date(pred.timestamp) > new Date(latestPredictions[pred.component].timestamp)
    ) {
      latestPredictions[pred.component] = pred
    }

    // For timeline data
    timelineData.push({
      component: pred.component,
      timestamp: new Date(pred.timestamp).toLocaleString(),
      probability: pred.failure_probability,
    })
  })

  // Sort timeline data by timestamp
  timelineData.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())

  // Convert to chart data
  const byComponentData = Object.keys(byComponent).map((component) => ({
    name: component,
    value: byComponent[component],
  }))

  const byProbabilityData = Object.keys(probabilityRanges).map((range) => ({
    name: range,
    value: probabilityRanges[range],
  }))

  return {
    byComponent: byComponentData,
    byProbability: byProbabilityData,
    timeline: timelineData,
    latestPredictions: Object.values(latestPredictions),
  }
}

export function PredictionsTab({ data }: { data: any }) {
  // Process the predictions data
  const predictionsData = processPredictionsData(data.predictions)

  // COLORS for pie charts
  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"]

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Failure Predictions</h2>
        <Link href="/predictions/new">
          <Button>Run New Prediction</Button>
        </Link>
      </div>

      {predictionsData.latestPredictions && predictionsData.latestPredictions.length > 0 ? (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Latest Predictions</CardTitle>
              <CardDescription>Most recent failure probability predictions for each component</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {predictionsData.latestPredictions.map((prediction: any, index: number) => (
                  <Card key={index}>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">{prediction.component}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{(prediction.failure_probability * 100).toFixed(1)}%</div>
                      <p className="text-xs text-muted-foreground">
                        Last updated: {new Date(prediction.timestamp).toLocaleString()}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Predictions by Component</CardTitle>
                <CardDescription>Number of predictions made for each component</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={predictionsData.byComponent}
                        cx="50%"
                        cy="50%"
                        labelLine={true}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {predictionsData.byComponent.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value} predictions`, "Count"]} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Predictions by Probability Range</CardTitle>
                <CardDescription>Distribution of failure probability predictions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={predictionsData.byProbability}
                        cx="50%"
                        cy="50%"
                        labelLine={true}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {predictionsData.byProbability.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value} predictions`, "Count"]} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Prediction Timeline</CardTitle>
              <CardDescription>Historical failure probability predictions over time</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="all">
                <TabsList>
                  <TabsTrigger value="all">All Components</TabsTrigger>
                  {Array.from(new Set(predictionsData.timeline.map((item) => item.component))).map((component) => (
                    <TabsTrigger key={component} value={component}>
                      {component}
                    </TabsTrigger>
                  ))}
                </TabsList>

                <TabsContent value="all">
                  <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={predictionsData.timeline}>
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
                        {Array.from(new Set(predictionsData.timeline.map((item) => item.component))).map(
                          (component, index) => (
                            <Line
                              key={component}
                              type="monotone"
                              dataKey="probability"
                              data={predictionsData.timeline.filter((item) => item.component === component)}
                              name={component}
                              stroke={COLORS[index % COLORS.length]}
                              activeDot={{ r: 8 }}
                            />
                          ),
                        )}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </TabsContent>

                {Array.from(new Set(predictionsData.timeline.map((item) => item.component))).map((component) => (
                  <TabsContent key={component} value={component}>
                    <div className="h-[400px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={predictionsData.timeline.filter((item) => item.component === component)}>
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
                          <Tooltip
                            formatter={(value: any) => [`${(value * 100).toFixed(2)}%`, "Failure Probability"]}
                          />
                          <Legend />
                          <Line
                            type="monotone"
                            dataKey="probability"
                            stroke={COLORS[0]}
                            activeDot={{ r: 8 }}
                            name={component}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            </CardContent>
          </Card>
        </>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center p-6">
            <div className="text-center space-y-4">
              <h3 className="text-xl font-medium">No prediction data available</h3>
              <p className="text-muted-foreground">Run a prediction to see results here.</p>
              <Link href="/predictions/new">
                <Button>Run New Prediction</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
