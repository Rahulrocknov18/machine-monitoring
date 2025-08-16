import { NextResponse } from "next/server"
import { supabase } from "@/lib/supabase"

export async function GET(request: Request) {
  try {
    const url = new URL(request.url)
    const component = url.searchParams.get("component")
    const parameter = url.searchParams.get("parameter")

    let query = supabase.from("thresholds").select("*")

    if (component) {
      query = query.eq("component", component)
    }

    if (parameter) {
      query = query.eq("parameter", parameter)
    }

    const { data, error } = await query

    if (error) {
      console.error("Error fetching thresholds:", error)
      return NextResponse.json({ error: "Failed to fetch thresholds" }, { status: 500 })
    }

    return NextResponse.json(data || [])
  } catch (error) {
    console.error("Error in thresholds API route:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    // Log the request body for debugging
    const body = await request.json()
    console.log("Received threshold update request:", body)

    const { component, parameter, lowerLimit, upperLimit, threshold, failureProbability } = body

    // Validate required fields
    if (!component || !parameter) {
      console.error("Missing required fields:", { component, parameter })
      return NextResponse.json({ error: "Component and parameter are required" }, { status: 400 })
    }

    // Validate numeric fields
    if (isNaN(lowerLimit) || isNaN(upperLimit) || isNaN(threshold)) {
      console.error("Invalid numeric values:", { lowerLimit, upperLimit, threshold })
      return NextResponse.json({ error: "Limit and threshold values must be numbers" }, { status: 400 })
    }

    console.log("Checking for existing threshold:", { component, parameter })

    // Check if the threshold already exists
    const { data: existingThresholds, error: fetchError } = await supabase
      .from("thresholds")
      .select("*")
      .eq("component", component)
      .eq("parameter", parameter)

    if (fetchError) {
      console.error("Error checking existing threshold:", fetchError)
      return NextResponse.json({ error: `Failed to check existing threshold: ${fetchError.message}` }, { status: 500 })
    }

    console.log("Existing thresholds:", existingThresholds)

    let result

    if (existingThresholds && existingThresholds.length > 0) {
      // Update existing threshold
      console.log("Updating existing threshold")
      result = await supabase
        .from("thresholds")
        .update({
          lower_limit: lowerLimit,
          upper_limit: upperLimit,
          threshold: threshold, // Changed from threshold_value to threshold
          failure_probability: failureProbability,
          updated_at: new Date().toISOString(),
        })
        .eq("component", component)
        .eq("parameter", parameter)
    } else {
      // Insert new threshold
      console.log("Inserting new threshold")
      result = await supabase.from("thresholds").insert({
        component,
        parameter,
        lower_limit: lowerLimit,
        upper_limit: upperLimit,
        threshold: threshold, // Changed from threshold_value to threshold
        failure_probability: failureProbability,
      })
    }

    if (result.error) {
      console.error("Error updating/inserting threshold:", result.error)
      return NextResponse.json({ error: `Failed to update threshold: ${result.error.message}` }, { status: 500 })
    }

    console.log("Threshold updated successfully")
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error in thresholds API route (POST):", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
