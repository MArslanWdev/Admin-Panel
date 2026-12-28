import { supaBase } from '../../src/lib/supabase.js'

export async function readUsers() {
  console.group('[READ:ReadUsers]')
  console.info('[READ:Started]', 'Fetching users from Supabase')

  if (!supaBase) {
    console.error('[ReadUsers:Config]', 'Supabase environment variables are missing')
    console.groupEnd()
    return { data: [], error: 'Supabase environment variables are missing.' }
  }

  const query = supaBase
    .from('users')
    .select('*')
    .order('created_at', { ascending: false })

  console.info('[READ:Query]', 'users.select(*) ordered by created_at descending')
  const { data, error } = await query

  if (error) {
    console.error('[ReadUsers:Failed]', error)
    console.groupEnd()
    return { data: [], error: error.message }
  }

  console.info('[READ:Success]', { rowCount: data?.length || 0, data })
  console.groupEnd()
  return { data: data || [], error: null }
}
