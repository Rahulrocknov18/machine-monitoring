"use client"

import type React from "react"

import { ResponsiveContainer, Line, LineChart, XAxis, YAxis, Bar, BarChart, Tooltip } from "recharts"
import type { TooltipProps } from "recharts"

export { Line, LineChart, XAxis, YAxis, Bar, BarChart, Tooltip, ResponsiveContainer }

interface ChartTooltipContentProps<T> {
  content: (props: TooltipProps<T, any>) => React.ReactNode | null
}

export function ChartContainer({ children }: { children: React.ReactNode }) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      {children}
    </ResponsiveContainer>
  )
}

export function ChartTooltip<T>({ content }: ChartTooltipContentProps<T>) {
  return <Tooltip<T> cursor={false} wrapperClassName="z-50" content={content} />
}

export function ChartTooltipContent<T>({ content }: ChartTooltipContentProps<T>) {
  return content
}
