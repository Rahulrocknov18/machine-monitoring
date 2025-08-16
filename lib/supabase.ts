// This is a simplified Supabase client that works in both client and server environments
// and handles the case where the package might not be installed yet

let supabaseClient: any = null

export async function getSupabase() {
  // If we already have a client instance, return it
  if (supabaseClient) return supabaseClient

  try {
    // Dynamically import the Supabase client to avoid issues during build time
    const { createClient } = await import("@supabase/supabase-js")

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error("Missing Supabase environment variables")
    }

    supabaseClient = createClient(supabaseUrl, supabaseAnonKey)
    return supabaseClient
  } catch (error) {
    console.error("Error initializing Supabase client:", error)
    // Return a mock client for development that won't break the app
    return {
      from: () => ({
        select: () => ({
          order: () => ({
            limit: () => ({
              eq: () => ({
                data: [],
                error: null,
              }),
            }),
          }),
        }),
      }),
    }
  }
}

// For server-side operations with higher privileges
export async function getSupabaseAdmin() {
  try {
    // Dynamically import the Supabase client
    const { createClient } = await import("@supabase/supabase-js")

    const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Missing Supabase admin environment variables")
    }

    return createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        persistSession: false,
      },
    })
  } catch (error) {
    console.error("Error initializing Supabase admin client:", error)
    // Return the same mock client
    return {
      from: () => ({
        select: () => ({
          order: () => ({
            limit: () => ({
              eq: () => ({
                data: [],
                error: null,
              }),
            }),
          }),
        }),
      }),
    }
  }
}
