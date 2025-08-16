import type React from "react"

interface DashboardHeaderProps {
  heading: string
  description?: string
  action?: React.ReactNode
}

export function DashboardHeader({ heading, description, action }: DashboardHeaderProps) {
  return (
    <div className="flex justify-between items-center">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{heading}</h1>
        {description && <p className="text-muted-foreground">{description}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}
