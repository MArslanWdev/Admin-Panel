import { supaBase } from '../../src/lib/supabase.js'

export async function deleteUser(user) {
  console.group('[DELETE:DeleteUser]')
  console.info('[DELETE:Started]', { user })

  if (!supaBase) {
    console.error('[DeleteUser:Config]', 'Supabase environment variables are missing')
    console.groupEnd()
    return { success: false, error: 'Supabase environment variables are missing.' }
  }

  if (!user) {
    console.error('[DeleteUser:Validation]', 'User is required')
    console.groupEnd()
    return { success: false, error: 'User is required.' }
  }

  const column = user.id ? 'id' : 'email'
  const value = user.id || user.email

  console.info('[DELETE:Identifier]', { column, value })
  const { data, error } = await supaBase
    .from('users')
    .delete()
    .eq(column, value)
    .select()

  if (error) {
    console.error('[DELETE:Failed]', error)
    console.groupEnd()
    return { success: false, error: error.message }
  }

  if (!data?.length) {
    console.error('[DELETE:NoRowDeleted]', { column, value })
    console.groupEnd()
    return { success: false, error: 'No matching user row was deleted.' }
  }

  console.info('[DELETE:Success]', { column, value, deletedRows: data })
  console.groupEnd()
  return { success: true, error: null }
}
