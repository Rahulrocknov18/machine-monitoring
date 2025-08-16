"use client"

import { useEffect, useRef } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function CanvasChart() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Set canvas dimensions
    canvas.width = canvas.offsetWidth
    canvas.height = canvas.offsetHeight

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Sample data
    const data = [50, 100, 150, 120, 200, 180, 250]

    // Calculate dimensions
    const padding = 40
    const chartWidth = canvas.width - padding * 2
    const chartHeight = canvas.height - padding * 2
    const barWidth = chartWidth / data.length - 10
    const maxValue = Math.max(...data)

    // Draw axes
    ctx.beginPath()
    ctx.moveTo(padding, padding)
    ctx.lineTo(padding, canvas.height - padding)
    ctx.lineTo(canvas.width - padding, canvas.height - padding)
    ctx.strokeStyle = "#888"
    ctx.stroke()

    // Draw bars
    data.forEach((value, index) => {
      const x = padding + index * (barWidth + 10)
      const barHeight = (value / maxValue) * chartHeight
      const y = canvas.height - padding - barHeight

      ctx.fillStyle = "#3b82f6"
      ctx.fillRect(x, y, barWidth, barHeight)

      // Draw value on top of bar
      ctx.fillStyle = "#000"
      ctx.font = "12px Arial"
      ctx.textAlign = "center"
      ctx.fillText(value.toString(), x + barWidth / 2, y - 5)

      // Draw x-axis label
      ctx.fillText(`Item ${index + 1}`, x + barWidth / 2, canvas.height - padding + 15)
    })

    // Draw y-axis labels
    for (let i = 0; i <= 5; i++) {
      const value = Math.round((maxValue / 5) * i)
      const y = canvas.height - padding - (value / maxValue) * chartHeight

      ctx.fillStyle = "#000"
      ctx.font = "12px Arial"
      ctx.textAlign = "right"
      ctx.fillText(value.toString(), padding - 5, y + 4)

      // Draw grid line
      ctx.beginPath()
      ctx.moveTo(padding, y)
      ctx.lineTo(canvas.width - padding, y)
      ctx.strokeStyle = "#eee"
      ctx.stroke()
    }
  }, [])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Basic Canvas Chart</CardTitle>
      </CardHeader>
      <CardContent>
        <div style={{ width: "100%", height: "300px", position: "relative" }}>
          <canvas
            ref={canvasRef}
            style={{
              width: "100%",
              height: "100%",
              display: "block",
            }}
          />
        </div>
      </CardContent>
    </Card>
  )
}
