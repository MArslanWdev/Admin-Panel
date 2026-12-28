import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

console.info('[Supabase:Config]', {
  hasUrl: Boolean(supabaseUrl),
  hasPublishableKey: Boolean(supabaseKey),
})

export const supaBase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : null

