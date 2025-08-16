import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import type { ComponentData, ThresholdData } from "@/lib/types"
import { AlertCircle, CheckCircle, AlertTriangle } from "lucide-react"
import { formatDate } from "@/lib/utils"

interface StatusTableProps {
  data: ComponentData[]
  thresholds: ThresholdData[]
}

export default function StatusTable({ data, thresholds }: StatusTableProps) {
  // Group data by parameter and get the latest reading for each
  const latestReadings = data.reduce(
    (acc, item) => {
      if (!acc[item.parameter] || new Date(item.timestamp) > new Date(acc[item.parameter].timestamp)) {
        acc[item.parameter] = item
      }
      return acc
    },
    {} as Record<string, ComponentData>,
  )

  // Convert to array and sort by parameter
  const sortedReadings = Object.values(latestReadings).sort((a, b) => a.parameter.localeCompare(b.parameter))

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Parameter</TableHead>
          <TableHead>Current Value</TableHead>
          <TableHead>Threshold Range</TableHead>
          <TableHead>Last Updated</TableHead>
          <TableHead>Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {sortedReadings.map((reading) => {
          const threshold = thresholds.find((t) => t.parameter === reading.parameter)

          let status = "normal"
          let StatusIcon = CheckCircle
          let statusColor = "text-green-500"

          if (threshold) {
            if (reading.value < threshold.lowerLimit || reading.value > threshold.upperLimit) {
              status = threshold.failureProbability === "High" ? "critical" : "warning"
              StatusIcon = threshold.failureProbability === "High" ? AlertCircle : AlertTriangle
              statusColor = threshold.failureProbability === "High" ? "text-red-500" : "text-yellow-500"
            }
          }

          return (
            <TableRow key={reading.parameter}>
              <TableCell className="font-medium">{reading.parameter}</TableCell>
              <TableCell>{reading.value}</TableCell>
              <TableCell>{threshold ? `${threshold.lowerLimit} - ${threshold.upperLimit}` : "N/A"}</TableCell>
              <TableCell>{formatDate(new Date(reading.timestamp))}</TableCell>
              <TableCell>
                <div className="flex items-center">
                  <StatusIcon className={`h-4 w-4 mr-1 ${statusColor}`} />
                  <span className="capitalize">{status}</span>
                </div>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
