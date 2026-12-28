import { useEffect, useState } from 'react'
import OptionMenu from '../../src/components/OptionMenu.jsx'
import ErrorModal from '../../src/components/ErrorModal.jsx'

function EditUserModal({ user, isOpen, onCancel, onSave }) {
  const [form, setForm] = useState({ name: '', email: '', role: 'Viewer', status: 'Active' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [isErrorOpen, setIsErrorOpen] = useState(false)

  useEffect(() => {
    if (isOpen && user) {
      setForm({
        name: user.name || '',
        email: user.email || '',
        role: user.role || 'Viewer',
        status: user.status || 'Active',
      })
      setSubmitError('')
      setIsErrorOpen(false)
      setIsSubmitting(false)
    } else if (!isOpen) {
      setIsSubmitting(false)
    }
  }, [isOpen, user])

  if (!isOpen || !user) return null

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!form.name.trim() || !form.email.trim() || isSubmitting) return

    setIsSubmitting(true)
    setSubmitError('')
    setIsErrorOpen(false)

    try {
      const result = await onSave(form)

      if (!result.success) {
        setSubmitError(result.error || 'Unable to update user.')
        setIsErrorOpen(true)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onCancel()
    }}>
      <section className="edit-user-modal" role="dialog" aria-modal="true" aria-labelledby="edit-user-title">
        <header className="modal-header">
          <div>
            <h2 id="edit-user-title">Edit user</h2>
            <p>Update account information and access</p>
          </div>
          <button className="modal-close" type="button" aria-label="Close" onClick={onCancel}>×</button>
        </header>

        <form className="edit-user-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Full name</span>
            <input required value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} />
          </label>

          <label className="form-field">
            <span>Email address</span>
            <input required type="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} />
          </label>

          <div className="form-field">
            <span>Role</span>
            <div className="form-select-row">
              <OptionMenu
                label="Select role"
                value={form.role}
                options={['Viewer', 'Editor', 'Admin']}
                onChange={(value) => setForm((current) => ({ ...current, role: value }))}
              />
              <OptionMenu
                label="Select status"
                value={form.status}
                options={['Active', 'Suspended']}
                onChange={(value) => setForm((current) => ({ ...current, status: value }))}
              />
            </div>
          </div>

          <footer className="modal-actions">
            <button className="cancel-button" type="button" onClick={onCancel} disabled={isSubmitting}>Cancel</button>
            <button className="create-button" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Save changes'}</button>
          </footer>
        </form>
      </section>
      {isErrorOpen && <ErrorModal error={submitError} onClose={() => setIsErrorOpen(false)} />}
    </div>
  )
}

export default EditUserModal
