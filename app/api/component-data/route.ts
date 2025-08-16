import { NextResponse } from "next/server"
import { getSupabaseAdmin } from "@/lib/supabase"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const component = searchParams.get("component")
    const limit = searchParams.get("limit") || "100"

    const supabase = await getSupabaseAdmin()

    let query = supabase
      .from("component_data")
      .select("*")
      .order("timestamp", { ascending: false })
      .limit(Number.parseInt(limit))

    if (component) {
      query = query.eq("component", component)
    }

    const { data, error } = await query

    if (error) {
      console.error("Error fetching component data:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error in component-data API route:", error)
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 })
  }
}
