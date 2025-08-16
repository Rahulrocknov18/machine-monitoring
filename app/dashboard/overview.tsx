"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "@/components/ui/chart"
import { getAllComponents } from "@/lib/data/component-data"

export function Overview() {
  const [failureProbabilityData, setFailureProbabilityData] = useState<{ day: string; probability: number }[]>([])
  const [componentInteractions, setComponentInteractions] = useState<{ name: string; value: number }[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 500))

        // Generate failure probability data
        const probabilityData = [
          { day: "Day 0", probability: 0.05 },
          { day: "Day 30", probability: 0.1 },
          { day: "Day 60", probability: 0.2 },
          { day: "Day 90", probability: 0.3 },
          { day: "Day 120", probability: 0.4 },
        ]

        // Generate component interactions
        const components = getAllComponents()
        const interactions = []

        // Generate interactions between components
        for (let i = 0; i < components.length; i++) {
          for (let j = i + 1; j < components.length; j++) {
            interactions.push({
              name: `${components[i].name}-${components[j].name}`,
              value: Math.floor(Math.random() * 30) + 10, // Random value for demo
            })
          }
        }

        // Sort by value and take top 5
        const topInteractions = interactions.sort((a, b) => b.value - a.value).slice(0, 5)

        setFailureProbabilityData(probabilityData)
        setComponentInteractions(topInteractions)
      } catch (error) {
        console.error("Error fetching overview data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Loading...</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Loading...</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Failure Probability Over Time</CardTitle>
          <CardDescription>Probability of component failure over the next year</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={failureProbabilityData}>
                <XAxis dataKey="day" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${(value * 100).toFixed(0)}%`}
                />
                <Bar dataKey="probability" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Component Interaction Effect</CardTitle>
          <CardDescription>Top 5 most influential component interactions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={componentInteractions}>
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
