"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import type { FailurePrediction } from "@/lib/types"

interface FailurePredictionsChartProps {
  data: FailurePrediction[]
}

export function FailurePredictionsChart({ data }: FailurePredictionsChartProps) {
  // Ensure we have data to display
  const chartData = data || [
    { component: "Hydraulics", daysUntilFailure: 2 },
    { component: "Transmission", daysUntilFailure: 2 },
    { component: "Cooling System", daysUntilFailure: 3 },
    { component: "Air Filter", daysUntilFailure: 1 },
    { component: "Fuel System", daysUntilFailure: 0 },
    { component: "Engine", daysUntilFailure: 0 },
  ]

  return (
    <div style={{ width: "100%", height: 300 }}>
      <ResponsiveContainer>
        <BarChart
          data={chartData}
          margin={{
            top: 5,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="component" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="daysUntilFailure" fill="#8884d8" name="Days Until Failure" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
