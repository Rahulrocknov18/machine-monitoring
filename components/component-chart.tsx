"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { ComponentData, ThresholdData } from "@/lib/types"
import { ChartContainer, ChartTooltip, ChartTooltipContent, Line, LineChart, XAxis, YAxis } from "@/components/ui/chart"
import { formatDate } from "@/lib/utils"

interface ComponentChartProps {
  data: ComponentData[]
  title: string
  thresholds: ThresholdData[]
}

export default function ComponentChart({ data, title, thresholds }: ComponentChartProps) {
  const [selectedParameter, setSelectedParameter] = useState<string | null>(data.length > 0 ? data[0].parameter : null)

  // Group data by parameter
  const parameterGroups = data.reduce(
    (groups, item) => {
      if (!groups[item.parameter]) {
        groups[item.parameter] = []
      }
      groups[item.parameter].push(item)
      return groups
    },
    {} as Record<string, ComponentData[]>,
  )

  // Get unique parameters
  const parameters = Object.keys(parameterGroups)

  // Get data for selected parameter
  const selectedData = selectedParameter ? parameterGroups[selectedParameter] : []

  // Sort by date
  const sortedData = [...selectedData].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())

  // Find threshold for selected parameter
  const threshold = thresholds.find((t) => t.parameter === selectedParameter)

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>Real-time parameter monitoring</CardDescription>
        <div className="flex flex-wrap gap-2 mt-2">
          {parameters.map((param) => (
            <button
              key={param}
              onClick={() => setSelectedParameter(param)}
              className={`px-3 py-1 text-sm rounded-full ${
                selectedParameter === param
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground"
              }`}
            >
              {param}
            </button>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        {selectedData.length > 0 ? (
          <div className="h-[300px]">
            <ChartContainer>
              <LineChart data={sortedData}>
                <XAxis dataKey="timestamp" tickFormatter={(value) => formatDate(new Date(value))} tickCount={5} />
                <YAxis />
                <Line dataKey="value" stroke="#2563eb" strokeWidth={2} dot={true} />
                {threshold && (
                  <>
                    <Line
                      dataKey={() => threshold.lowerLimit}
                      stroke="#ef4444"
                      strokeWidth={1}
                      strokeDasharray="5 5"
                      dot={false}
                    />
                    <Line
                      dataKey={() => threshold.upperLimit}
                      stroke="#ef4444"
                      strokeWidth={1}
                      strokeDasharray="5 5"
                      dot={false}
                    />
                  </>
                )}
                <ChartTooltip>
                  <ChartTooltipContent
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload as ComponentData
                        return (
                          <div className="p-2 bg-white shadow rounded border">
                            <p className="font-medium">{data.parameter}</p>
                            <p>Value: {data.value}</p>
                            <p>Time: {formatDate(new Date(data.timestamp))}</p>
                            {threshold && (
                              <p className="text-xs text-gray-500">
                                Limits: {threshold.lowerLimit} - {threshold.upperLimit}
                              </p>
                            )}
                          </div>
                        )
                      }
                      return null
                    }}
                  />
                </ChartTooltip>
              </LineChart>
            </ChartContainer>
          </div>
        ) : (
          <div className="h-[300px] flex items-center justify-center">
            <p className="text-gray-500">No data available for {selectedParameter}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
