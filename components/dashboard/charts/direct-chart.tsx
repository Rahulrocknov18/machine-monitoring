"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from "@/components/ui/chart"

export function DirectChart() {
  // Sample data
  const data = [
    {
      name: "Jan",
      total: 100,
    },
    {
      name: "Feb",
      total: 200,
    },
    {
      name: "Mar",
      total: 150,
    },
    {
      name: "Apr",
      total: 300,
    },
    {
      name: "May",
      total: 250,
    },
    {
      name: "Jun",
      total: 400,
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Direct Chart Test</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis
                stroke="#888888"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${value}`}
              />
              <Bar dataKey="total" fill="#16a34a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
