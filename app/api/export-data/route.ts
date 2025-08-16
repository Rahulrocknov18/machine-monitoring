import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const type = searchParams.get("type")

    if (!type) {
      return NextResponse.json({ error: "Type parameter is required" }, { status: 400 })
    }

    const supabase = createClient()
    let data

    switch (type) {
      case "component":
        const { data: componentData, error: componentError } = await supabase.from("component_data").select("*")

        if (componentError) throw componentError
        data = componentData
        break

      case "prediction":
        const { data: predictionData, error: predictionError } = await supabase.from("predictions").select("*")

        if (predictionError) throw predictionError
        data = predictionData
        break

      case "threshold":
        const { data: thresholdData, error: thresholdError } = await supabase.from("thresholds").select("*")

        if (thresholdError) throw thresholdError
        data = thresholdData
        break

      default:
        return NextResponse.json({ error: "Invalid type parameter" }, { status: 400 })
    }

    // Convert data to CSV
    const headers = Object.keys(data[0] || {}).join(",")
    const rows = data.map((row: any) => Object.values(row).join(","))
    const csv = [headers, ...rows].join("\n")

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename=${type}-data.csv`,
      },
    })
  } catch (error) {
    console.error("Error exporting data:", error)
    return NextResponse.json({ error: "Failed to export data" }, { status: 500 })
  }
}
