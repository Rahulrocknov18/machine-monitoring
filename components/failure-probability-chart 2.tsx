"use client"

import { ChartContainer, ChartTooltip, ChartTooltipContent, Bar, BarChart, XAxis, YAxis } from "@/components/ui/chart"

interface FailureProbabilityChartProps {
  failureProbability: number
  daysToFailure: number | null
}

export default function FailureProbabilityChart({ failureProbability, daysToFailure }: FailureProbabilityChartProps) {
  // Generate data for the next 30 days or until predicted failure
  const days = daysToFailure ? Math.min(daysToFailure, 30) : 30

  const data = Array.from({ length: days }, (_, i) => {
    // Increase probability as we get closer to failure day
    let probability = failureProbability

    if (daysToFailure) {
      // Exponential growth of probability as we approach failure day
      probability = failureProbability * Math.exp((i / daysToFailure) * 1.5)
      // Cap at 1.0
      probability = Math.min(probability, 1.0)
    }

    return {
      day: i + 1,
      probability: probability,
    }
  })

  // Determine color based on probability
  const getBarColor = (probability: number) => {
    if (probability < 0.3) return "#22c55e" // green
    if (probability < 0.7) return "#eab308" // yellow
    return "#ef4444" // red
  }

  return (
    <div className="h-[300px]">
      <ChartContainer>
        <BarChart data={data}>
          <XAxis dataKey="day" tickFormatter={(value) => `Day ${value}`} tickCount={5} />
          <YAxis tickFormatter={(value) => `${(value * 100).toFixed(0)}%`} domain={[0, 1]} />
          <Bar dataKey="probability" fill={(data) => getBarColor(data.probability)} />
          <ChartTooltip>
            <ChartTooltipContent
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload
                  return (
                    <div className="p-2 bg-white shadow rounded border">
                      <p className="font-medium">Day {data.day}</p>
                      <p>Failure Probability: {(data.probability * 100).toFixed(1)}%</p>
                    </div>
                  )
                }
                return null
              }}
            />
          </ChartTooltip>
        </BarChart>
      </ChartContainer>
    </div>
  )
}
