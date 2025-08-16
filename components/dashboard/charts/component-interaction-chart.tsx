"use client"

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts"
import type { ComponentInteraction } from "@/lib/types"

interface ComponentInteractionChartProps {
  data: ComponentInteraction[]
}

export function ComponentInteractionChart({ data }: ComponentInteractionChartProps) {
  // Ensure we have data to display
  const chartData = data || [
    { name: "Engine-Fuel", value: 30 },
    { name: "Engine-Drive", value: 25 },
    { name: "Fuel-Drive", value: 20 },
    { name: "Engine-Misc", value: 15 },
    { name: "Fuel-Misc", value: 10 },
  ]

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8"]

  return (
    <div style={{ width: "100%", height: 300 }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
            nameKey="name"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
