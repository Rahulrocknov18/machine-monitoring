"use client"
import type { PredictionData, ThresholdData } from "@/lib/types"
import { ChartContainer, ChartTooltip, ChartTooltipContent, Line, LineChart, XAxis, YAxis } from "@/components/ui/chart"
import { formatDate } from "@/lib/utils"

interface PredictionChartProps {
  predictions: PredictionData[]
  thresholds: ThresholdData[]
}

export default function PredictionChart({ predictions, thresholds }: PredictionChartProps) {
  // Get unique component-parameter combinations
  const parameterKeys = [...new Set(predictions.map((p) => `${p.component}_${p.parameter}`))]

  // Select top 3 critical parameters based on failure probability
  const criticalParameters = parameterKeys
    .map((key) => {
      const [component, parameter] = key.split("_")
      const threshold = thresholds.find((t) => t.component === component && t.parameter === parameter)

      return {
        key,
        component,
        parameter,
        failureProbability: threshold?.failureProbability || "Low",
      }
    })
    .sort((a, b) => {
      const probRank = { High: 3, Medium: 2, Low: 1 }
      return (
        probRank[b.failureProbability as keyof typeof probRank] -
        probRank[a.failureProbability as keyof typeof probRank]
      )
    })
    .slice(0, 3)

  // Prepare data for chart
  const chartData = predictions
    .filter((p) => criticalParameters.some((cp) => cp.component === p.component && cp.parameter === p.parameter))
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())

  // Colors for different parameters
  const colors = ["#2563eb", "#16a34a", "#d97706"]

  return (
    <div className="h-[300px]">
      <ChartContainer>
        <LineChart data={chartData}>
          <XAxis dataKey="timestamp" tickFormatter={(value) => formatDate(new Date(value))} tickCount={5} />
          <YAxis />

          {criticalParameters.map((cp, index) => (
            <Line
              key={cp.key}
              type="monotone"
              dataKey={(item: PredictionData) =>
                item.component === cp.component && item.parameter === cp.parameter ? item.value : null
              }
              name={`${cp.component} ${cp.parameter}`}
              stroke={colors[index % colors.length]}
              strokeWidth={2}
              connectNulls={true}
            />
          ))}

          <ChartTooltip>
            <ChartTooltipContent
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload as PredictionData
                  return (
                    <div className="p-2 bg-white shadow rounded border">
                      <p className="font-medium">
                        {data.component} - {data.parameter}
                      </p>
                      <p>Predicted: {data.value.toFixed(2)}</p>
                      <p>Time: {formatDate(new Date(data.timestamp))}</p>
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
  )
}
