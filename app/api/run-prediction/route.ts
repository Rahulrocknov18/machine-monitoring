import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function POST(request: Request) {
  try {
    const config = await request.json()

    // In a real application, this would call a Python backend
    // For now, we'll simulate a prediction result

    // Generate mock prediction results
    const predictionResults = {
      daysUntilFailure: Math.floor(Math.random() * 200) + 100,
      failureProbability: Math.random() * 0.5,
      componentPredictions: [
        { component: "Engine", daysUntilFailure: Math.floor(Math.random() * 300) + 100 },
        { component: "Drive", daysUntilFailure: Math.floor(Math.random() * 300) + 100 },
        { component: "Fuel", daysUntilFailure: Math.floor(Math.random() * 300) + 100 },
        { component: "Misc", daysUntilFailure: Math.floor(Math.random() * 300) + 100 },
      ],
    }

    // Store prediction results in database
    const supabase = createClient()

    const { error } = await supabase.from("predictions").insert({
      component: "System",
      parameter: "Overall",
      value: predictionResults.failureProbability,
      timestamp: new Date().toISOString(),
      failure_probability: predictionResults.failureProbability,
    })

    if (error) {
      throw error
    }

    return NextResponse.json(predictionResults)
  } catch (error) {
    console.error("Error running prediction:", error)
    return NextResponse.json({ error: "Failed to run prediction" }, { status: 500 })
  }
}
