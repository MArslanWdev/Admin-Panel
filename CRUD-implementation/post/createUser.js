import { supaBase } from '../../src/lib/supabase.js'

export async function createUser(user) {
  console.group('[CreateUser:Service]')

  try {
    console.info('[CreateUser:Input]', {
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      hasPhoto: Boolean(user.photoFile),
    })

    if (!supaBase) {
      console.error('[CreateUser:Configuration]', 'Supabase environment variables are missing')
      console.groupEnd()
      return { data: null, error: 'Supabase environment variables are missing.', warning: '' }
    }

    if (!user.name?.trim() || !user.email?.trim()) {
      console.error('[CreateUser:Validation]', 'Full name and email are required')
      console.groupEnd()
      return { data: null, error: 'Full name and email are required.', warning: '' }
    }

    const photo = user.photoFile
    if (photo) {
      if (!photo.type?.startsWith('image/')) {
        console.error('[CreateUser:PhotoValidation]', 'Invalid image type', photo.type)
        console.groupEnd()
        return { data: null, error: 'Please upload an image file.', warning: '' }
      }

      if (photo.size > 2 * 1024 * 1024) {
        console.error('[CreateUser:PhotoValidation]', 'Image exceeds 2MB', photo.size)
        console.groupEnd()
        return { data: null, error: 'Image must be under 2MB.', warning: '' }
      }
    }

    console.info('[CreateUser:InsertStarted]', {
      name: user.name.trim(),
      email: user.email.trim(),
      role: user.role?.toLowerCase() || 'user',
      status: user.status?.toLowerCase() || 'active',
    })

    const { data: insertedRows, error: insertError } = await supaBase
      .from('users')
      .insert([{
        name: user.name.trim(),
        email: user.email.trim(),
        role: user.role?.toLowerCase() || 'user',
        status: user.status?.toLowerCase() || 'active',
        avatar_url: null,
      }])
      .select()

    if (insertError) {
      console.error('[CreateUser:InsertFailed]', insertError)
      console.groupEnd()
      return { data: null, error: insertError.message, warning: '' }
    }

    const createdUser = insertedRows?.[0]
    console.info('[CreateUser:InsertSuccess]', insertedRows)

    if (!photo || !createdUser) {
      console.groupEnd()
      return { data: insertedRows || [], error: null, warning: '' }
    }

    const extension = photo.name.includes('.')
      ? photo.name.split('.').pop().toLowerCase()
      : 'jpg'
    const fileName = `${crypto.randomUUID()}.${extension}`

    console.info('[CreateUser:PhotoUpload]', { fileName, bucket: 'user-profiles' })
    const { data: uploadData, error: uploadError } = await supaBase.storage
      .from('user-profiles')
      .upload(fileName, photo, {
        contentType: photo.type,
        upsert: false,
      })

    if (uploadError) {
      console.error('[CreateUser:PhotoUploadFailed]', uploadError)
      console.groupEnd()
      return {
        data: insertedRows,
        error: null,
        warning: `User created, but profile photo failed: ${uploadError.message}`,
      }
    }

    const { data: imageData } = supaBase.storage
      .from('user-profiles')
      .getPublicUrl(fileName)

    const avatarUrl = imageData.publicUrl
    console.info('[CreateUser:PhotoUploadSuccess]', { uploadData, avatarUrl })

    const { data: updatedRows, error: updateError } = await supaBase
      .from('users')
      .update({ avatar_url: avatarUrl })
      .eq('id', createdUser.id)
      .select()

    if (updateError) {
      console.error('[CreateUser:AvatarUpdateFailed]', updateError)
      console.groupEnd()
      return {
        data: insertedRows,
        error: null,
        warning: `User created, but profile photo link failed: ${updateError.message}`,
      }
    }

    console.info('[CreateUser:AvatarUpdateSuccess]', updatedRows)
    console.groupEnd()
    return { data: updatedRows || insertedRows, error: null, warning: '' }
  } catch (error) {
    console.error('[CreateUser:UnexpectedError]', error)
    console.groupEnd()
    return { data: null, error: error?.message || 'Unable to create user.', warning: '' }
  }
}
