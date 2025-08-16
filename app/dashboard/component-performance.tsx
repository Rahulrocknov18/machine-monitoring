"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Legend, Tooltip } from "recharts"

// Define the data type
interface DataPoint {
  month: string
  Engine: number
  Drive: number
  Fuel: number
  Misc: number
}

// Sample data structure with multiple components
const generateSampleData = (): DataPoint[] => {
  const months = ["May 2022", "Jun 2022", "Jul 2022", "Aug 2022", "Sep 2022", "Oct 2022", "Nov 2022"]

  return months.map((month, index) => {
    return {
      month,
      Engine: 45 + Math.floor(Math.random() * 5) + index * 2,
      Drive: 40 + Math.floor(Math.random() * 6) + index * 1.5,
      Fuel: 50 + Math.floor(Math.random() * 4) + index * 1.2,
      Misc: 35 + Math.floor(Math.random() * 7) + index * 1.8,
    }
  })
}

export function ComponentPerformance() {
  const [data, setData] = useState<DataPoint[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // In a real application, this would fetch from your API
    // For now, we'll use sample data
    const fetchData = async () => {
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 500))
        setData(generateSampleData())
      } catch (error) {
        console.error("Error fetching component performance data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Component Performance</CardTitle>
          <CardDescription>Monitor individual component metrics and thresholds</CardDescription>
        </CardHeader>
        <CardContent className="h-[400px] flex items-center justify-center">
          <p>Loading component data...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Component Performance</CardTitle>
        <CardDescription>Monitor individual component metrics and thresholds</CardDescription>
      </CardHeader>
      <CardContent className="h-[400px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="Engine" stroke="#2563eb" activeDot={{ r: 8 }} strokeWidth={2} />
            <Line type="monotone" dataKey="Drive" stroke="#16a34a" activeDot={{ r: 8 }} strokeWidth={2} />
            <Line type="monotone" dataKey="Fuel" stroke="#ea580c" activeDot={{ r: 8 }} strokeWidth={2} />
            <Line type="monotone" dataKey="Misc" stroke="#8b5cf6" activeDot={{ r: 8 }} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
