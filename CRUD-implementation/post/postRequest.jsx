import { useEffect, useRef, useState } from 'react'
import OptionMenu from '../../src/components/OptionMenu.jsx'
import ErrorModal from '../../src/components/ErrorModal.jsx'

const emptyForm = {
  name: '',
  email: '',
  role: 'Viewer',
  status: 'Active',
  photoPreview: '',
  photoFile: null,
}

function PostRequest({ isOpen, onCancel, onCreate }) {
  const [form, setForm] = useState(emptyForm)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [isErrorOpen, setIsErrorOpen] = useState(false)
  const fileInputRef = useRef(null)

  useEffect(() => {
    console.info('[CreateUser:Modal]', { isOpen })
    if (!isOpen) {
      setForm(emptyForm)
      setSubmitError('')
      setIsErrorOpen(false)
      setIsSubmitting(false)
    }
  }, [isOpen])

  if (!isOpen) return null

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  const handlePhoto = (event) => {
    const file = event.target.files?.[0]
    console.info('[CreateUser:PhotoSelected]', {
      selected: Boolean(file),
      name: file?.name,
      type: file?.type,
      size: file?.size,
    })
    if (!file) return

    updateField('photoFile', file)
    const reader = new FileReader()
    reader.onload = () => updateField('photoPreview', reader.result)
    reader.readAsDataURL(file)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    console.info('[CreateUser:SubmitStarted]', {
      name: form.name,
      email: form.email,
      role: form.role,
      status: form.status,
      hasPhoto: Boolean(form.photoFile),
    })
    if (!form.name.trim() || !form.email.trim() || isSubmitting) {
      console.warn('[CreateUser:SubmitBlocked]', {
        hasName: Boolean(form.name.trim()),
        hasEmail: Boolean(form.email.trim()),
        isSubmitting,
      })
      return
    }

    setIsSubmitting(true)
    setSubmitError('')
    setIsErrorOpen(false)

    const initials = form.name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('')

    const created = await onCreate({
      initials: initials || 'U',
      name: form.name.trim(),
      email: form.email.trim(),
      role: form.role,
      status: form.status,
      photoFile: form.photoFile,
    })

    console.info('[CreateUser:SubmitCompleted]', created)
    if (!created.success) {
      setSubmitError(created.error || 'Unable to create user. Please try again.')
      setIsErrorOpen(true)
      setIsSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onCancel()
    }}>
      <section className="create-user-modal" role="dialog" aria-modal="true" aria-labelledby="create-user-title">
        <header className="modal-header">
          <div>
            <h2 id="create-user-title">Add new user</h2>
            <p>Create an account and assign access</p>
          </div>
          <button className="modal-close" type="button" aria-label="Close" onClick={onCancel}>×</button>
        </header>

        <form className="create-user-form" onSubmit={handleSubmit}>
          <button className="photo-picker" type="button" onClick={() => fileInputRef.current?.click()}>
            {form.photoPreview ? <img src={form.photoPreview} alt="Profile preview" /> : <span className="photo-plus">+</span>}
          </button>
          <input ref={fileInputRef} className="photo-input" type="file" accept="image/*" onChange={handlePhoto} />
          <span className="photo-name">Profile photo</span>
          <span className="photo-filename">
            <button type="button" onClick={() => fileInputRef.current?.click()}>Choose File</button>
            <span>{form.photoFile ? form.photoFile.name : 'No file chosen'}</span>
          </span>

          <label className="form-field">
            <span>Full name</span>
            <input
              required
              value={form.name}
              onChange={(event) => updateField('name', event.target.value)}
              placeholder="e.g. Ayesha Khan"
            />
          </label>

          <label className="form-field">
            <span>Email address</span>
            <input
              required
              type="email"
              value={form.email}
              onChange={(event) => updateField('email', event.target.value)}
              placeholder="name@company.com"
            />
          </label>

          <div className="form-field">
            <span>Role</span>
            <div className="form-select-row">
              <OptionMenu
                label="Select role"
                value={form.role}
                options={['Viewer', 'Editor', 'Admin']}
                onChange={(value) => updateField('role', value)}
              />
              <OptionMenu
                label="Select status"
                value={form.status}
                options={['Active', 'Suspended']}
                onChange={(value) => updateField('status', value)}
              />
            </div>
          </div>

          <footer className="modal-actions">
            <button className="cancel-button" type="button" onClick={onCancel} disabled={isSubmitting}>Cancel</button>
            <button className="create-button" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Creating...' : 'Create user'}</button>
          </footer>
        </form>
      </section>
      {isErrorOpen && <ErrorModal error={submitError} onClose={() => setIsErrorOpen(false)} />}
    </div>
  )
}

export default PostRequest
