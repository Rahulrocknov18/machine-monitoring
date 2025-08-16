"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MoreHorizontal } from "lucide-react"
import type { Alert } from "@/lib/types"

interface AlertHistoryTableProps {
  alerts: Alert[]
}

export function AlertHistoryTable({ alerts }: AlertHistoryTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Component</TableHead>
          <TableHead>Parameter</TableHead>
          <TableHead>Value</TableHead>
          <TableHead>Severity</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Time</TableHead>
          <TableHead className="w-[50px]"></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {alerts.map((alert) => (
          <TableRow key={alert.id}>
            <TableCell className="font-medium">{alert.component}</TableCell>
            <TableCell>{alert.parameter}</TableCell>
            <TableCell>
              {alert.value} {alert.threshold && `(Threshold: ${alert.threshold})`}
            </TableCell>
            <TableCell>
              <Badge variant={getSeverityVariant(alert.severity)}>{alert.severity}</Badge>
            </TableCell>
            <TableCell>
              <Badge variant={getStatusVariant(alert.status)}>{alert.status}</Badge>
            </TableCell>
            <TableCell>{alert.time}</TableCell>
            <TableCell>
              <Button variant="ghost" size="icon">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

function getSeverityVariant(severity: string): "default" | "destructive" | "outline" {
  switch (severity.toLowerCase()) {
    case "high":
      return "destructive"
    case "medium":
      return "default"
    default:
      return "outline"
  }
}

function getStatusVariant(status: string): "default" | "destructive" | "outline" {
  switch (status.toLowerCase()) {
    case "active":
      return "destructive"
    case "resolved":
      return "outline"
    default:
      return "default"
  }
}
