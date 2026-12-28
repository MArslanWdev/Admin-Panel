import { supaBase } from '../../src/lib/supabase.js'

export async function updateUser(user, changes) {
  console.group('[PUT:UpdateUser]')

  if (!supaBase) {
    console.error('[UpdateUser:Config]', 'Supabase environment variables is missing')
    console.groupEnd()
    return { data: null, error: 'Supabase environment variables are missing.' }
  }

  const identifierColumn = user?.id ? 'id' : 'email'
  const identifierValue = user?.id || user?.email

  if (!identifierValue) {
    console.error('[UpdateUser:Validation]', 'User ID or email is required')
    console.groupEnd()
    return { data: null, error: 'User ID or email is required.' }
  }

  if (!changes.name?.trim() || !changes.email?.trim()) {
    console.error('[UpdateUser:Validation]', 'Full name and email are required')
    console.groupEnd()
    return { data: null, error: 'Full name and email are required.' }
  }

  const payload = {
    name: changes.name.trim(),
    email: changes.email.trim(),
    role: changes.role?.toLowerCase() || 'user',
    status: changes.status?.toLowerCase() || 'active',
  }

  console.info('[PUT:Started]', { identifierColumn, identifierValue, payload })
  const { data, error } = await supaBase
    .from('users')
    .update(payload)
    .eq(identifierColumn, identifierValue)
    .select()

  if (error) {
    console.error('[PUT:Failed]', error)
    console.groupEnd()
    return { data: null, error: error.message }
  }

  if (!data?.length) {
    console.error('[PUT:NoRowUpdated]', { identifierColumn, identifierValue })
    console.groupEnd()
    return { data: null, error: 'No matching user row was updated.' }
  }

  console.info('[PUT:Success]', data)
  console.groupEnd()
  return { data: data || [], error: null }
}
