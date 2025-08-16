"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function SVGChart() {
  // Sample data
  const data = [50, 100, 150, 120, 200, 180, 250]
  const maxValue = Math.max(...data)

  // SVG dimensions
  const width = 800
  const height = 300
  const padding = 40
  const chartWidth = width - padding * 2
  const chartHeight = height - padding * 2
  const barWidth = chartWidth / data.length - 10

  return (
    <Card>
      <CardHeader>
        <CardTitle>Basic SVG Chart</CardTitle>
      </CardHeader>
      <CardContent>
        <div style={{ width: "100%", height: "300px", overflowX: "auto" }}>
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMidYMid meet">
            {/* X and Y axes */}
            <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke="#888" strokeWidth="1" />
            <line
              x1={padding}
              y1={height - padding}
              x2={width - padding}
              y2={height - padding}
              stroke="#888"
              strokeWidth="1"
            />

            {/* Bars */}
            {data.map((value, index) => {
              const x = padding + index * (barWidth + 10)
              const barHeight = (value / maxValue) * chartHeight
              const y = height - padding - barHeight

              return (
                <g key={index}>
                  <rect x={x} y={y} width={barWidth} height={barHeight} fill="#3b82f6" />
                  <text x={x + barWidth / 2} y={y - 5} textAnchor="middle" fontSize="12">
                    {value}
                  </text>
                  <text x={x + barWidth / 2} y={height - padding + 15} textAnchor="middle" fontSize="12">
                    Item {index + 1}
                  </text>
                </g>
              )
            })}

            {/* Y-axis labels and grid lines */}
            {Array.from({ length: 6 }).map((_, i) => {
              const value = Math.round((maxValue / 5) * i)
              const y = height - padding - (value / maxValue) * chartHeight

              return (
                <g key={`y-${i}`}>
                  <text x={padding - 5} y={y + 4} textAnchor="end" fontSize="12">
                    {value}
                  </text>
                  <line x1={padding} y1={y} x2={width - padding} y2={y} stroke="#eee" strokeWidth="1" />
                </g>
              )
            })}
          </svg>
        </div>
      </CardContent>
    </Card>
  )
}
