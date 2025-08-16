import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Process CSV file
    const text = await file.text()
    const rows = text.split("\n")

    // Check if the file has headers
    if (rows.length === 0) {
      return NextResponse.json({ error: "Empty file" }, { status: 400 })
    }

    // Parse headers
    const headers = rows[0].split(",").map((header) => header.trim())

    // Validate headers
    const requiredHeaders = ["Time", "Component", "Parameter", "Value"]
    const missingHeaders = requiredHeaders.filter((header) => !headers.includes(header))

    if (missingHeaders.length > 0) {
      return NextResponse.json(
        {
          error: `Missing required headers: ${missingHeaders.join(", ")}`,
        },
        { status: 400 },
      )
    }

    // Parse data rows
    const data = rows
      .slice(1)
      .map((row) => {
        const values = row.split(",")
        const rowData: Record<string, any> = {}

        headers.forEach((header, index) => {
          rowData[header] = values[index]?.trim()
        })

        return rowData
      })
      .filter((row) => row.Time && row.Component && row.Parameter && row.Value !== undefined)

    // Insert data into database
    const supabase = createClient()

    // Insert component data
    const { error: componentError } = await supabase.from("component_data").insert(
      data.map((item) => ({
        component: item.Component,
        parameter: item.Parameter,
        value: Number.parseFloat(item.Value),
        timestamp: formatTimestamp(item.Time),
      })),
    )

    if (componentError) {
      throw componentError
    }

    // Insert or update thresholds
    // Group by component and parameter to get min/max values
    const thresholdData = new Map()

    data.forEach((item) => {
      const key = `${item.Component}_${item.Parameter}`
      const value = Number.parseFloat(item.Value)

      if (!thresholdData.has(key)) {
        thresholdData.set(key, {
          component: item.Component,
          parameter: item.Parameter,
          lowerLimit: value,
          upperLimit: value,
          failureProbability: "Medium", // Default
        })
      } else {
        const threshold = thresholdData.get(key)
        threshold.lowerLimit = Math.min(threshold.lowerLimit, value)
        threshold.upperLimit = Math.max(threshold.upperLimit, value)
      }
    })

    // Add some margin to thresholds
    thresholdData.forEach((threshold) => {
      const range = threshold.upperLimit - threshold.lowerLimit
      threshold.lowerLimit = Math.max(0, threshold.lowerLimit - range * 0.1)
      threshold.upperLimit = threshold.upperLimit + range * 0.1
    })

    // Convert to match database column names (snake_case)
    const thresholdsForDb = Array.from(thresholdData.values()).map((threshold) => ({
      component: threshold.component,
      parameter: threshold.parameter,
      lower_limit: threshold.lowerLimit,
      upper_limit: threshold.upperLimit,
      failure_probability: threshold.failureProbability,
    }))

    // Upsert thresholds
    const { error: thresholdError } = await supabase
      .from("thresholds")
      .upsert(thresholdsForDb, { onConflict: "component,parameter" })

    if (thresholdError) {
      throw thresholdError
    }

    return NextResponse.json({ success: true, rowsProcessed: data.length })
  } catch (error) {
    console.error("Error uploading CSV:", error)
    return NextResponse.json({ error: "Failed to process CSV file" }, { status: 500 })
  }
}

// Helper function to format timestamp
function formatTimestamp(timeString: string): string {
  try {
    // Parse DD-MM-YYYY HH:MM format
    const [datePart, timePart] = timeString.split(" ")
    const [day, month, year] = datePart.split("-")

    // Create ISO string
    return `${year}-${month}-${day}T${timePart || "00:00"}:00Z`
  } catch (error) {
    // Return current date if parsing fails
    return new Date().toISOString()
  }
}
