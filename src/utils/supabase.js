
import { createClient } from "@supabase/supabase-js"

const supabaseUrl = "https://kstcbcshrzlxkiuqkusm.supabase.co"
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtzdGNiY3NocnpseGtpdXFrdXNtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIxODIwNTMsImV4cCI6MjA4Nzc1ODA1M30.VYlvAFic1ONGdJRkK9VH4KQphJkVZMFZ-Q6aQN0lpZc"

export const isSupabaseConfigured = !!supabaseUrl && !!supabaseKey

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
)