import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const threshold = await request.json()
    const supabase = createClient()

    const { error } = await supabase.from("thresholds").upsert(
      {
        component: threshold.component,
        parameter: threshold.parameter,
        lower_limit: threshold.lowerLimit,
        upper_limit: threshold.upperLimit,
        failure_probability: threshold.failureProbability,
      },
      { onConflict: "component,parameter" },
    )

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error updating threshold:", error)
    return NextResponse.json({ error: "Failed to update threshold" }, { status: 500 })
  }
}
