import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const component = searchParams.get("component")
    const status = searchParams.get("status")
    // Increase the default limit to fetch more alerts
    const limit = searchParams.get("limit") || "500" // Changed from 50 to 500

    const supabase = await getSupabaseAdmin()

    let query = supabase
      .from("alerts")
      .select("*")
      .order("timestamp", { ascending: false })
      .limit(Number.parseInt(limit))

    if (component) {
      query = query.eq("component", component)
    }

    if (status) {
      query = query.eq("status", status)
    }

    const { data, error } = await query

    if (error) {
      console.error("Error fetching alerts:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error in alerts API route:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
