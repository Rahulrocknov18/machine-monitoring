"use client"

import type React from "react"
import { useEffect } from "react"

interface DashboardShellProps {
  children: React.ReactNode
}

export function DashboardShell({ children }: DashboardShellProps) {
  // Add debugging to check if any global state or context is affecting component health values
  useEffect(() => {
    console.log("Dashboard shell mounted")
  }, [])

  return <div className="space-y-6">{children}</div>
}
