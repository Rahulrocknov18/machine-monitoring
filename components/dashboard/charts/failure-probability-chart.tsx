"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import type { FailureProbabilityData } from "@/lib/types"

interface FailureProbabilityChartProps {
  data: FailureProbabilityData[]
}

export function FailureProbabilityChart({ data }: FailureProbabilityChartProps) {
  // Ensure we have data to display
  const chartData = data || [
    { day: "Day 0", probability: 0.05 },
    { day: "Day 30", probability: 0.1 },
    { day: "Day 60", probability: 0.2 },
    { day: "Day 90", probability: 0.3 },
    { day: "Day 120", probability: 0.4 },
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
          <XAxis dataKey="day" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="probability" fill="#8884d8" name="Failure Probability" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
