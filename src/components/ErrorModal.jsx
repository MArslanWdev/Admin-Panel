function formatUserError(error) {
  const message = String(error || 'Something went wrong.')
  const lowerMessage = message.toLowerCase()

  if (lowerMessage.includes('duplicate key') && lowerMessage.includes('email')) {
    return {
      title: 'Email address already exists',
      message: 'A user is already registered with this email address. Use a different email and try again.',
      technical: message,
    }
  }

  if (lowerMessage.includes('row-level security') || lowerMessage.includes('permission denied')) {
    return {
      title: 'Action not permitted',
      message: 'Supabase permissions do not allow this action. Review the database policies and try again.',
      technical: message,
    }
  }

  if (lowerMessage.includes('bucket not found')) {
    return {
      title: 'Profile storage unavailable',
      message: 'The profile photo storage location could not be found. You can create the user without a photo or configure storage first.',
      technical: message,
    }
  }

  return {
    title: 'Unable to complete request',
    message: 'The operation could not be completed. Review the details and try again.',
    technical: message,
  }
}

function ErrorModal({ error, onClose }) {
  if (!error) return null

  const details = formatUserError(error)

  return (
    <div className="error-modal-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="error-modal" role="alertdialog" aria-modal="true" aria-labelledby="error-modal-title">
        <div className="error-modal-icon" aria-hidden="true">!</div>
        <div className="error-modal-content">
          <h2 id="error-modal-title">{details.title}</h2>
          <p>{details.message}</p>
          {details.technical && <details className="error-modal-technical">
            <summary>Technical details</summary>
            <code>{details.technical}</code>
          </details>}
        </div>
        <footer className="error-modal-actions">
          <button type="button" onClick={onClose}>Close</button>
        </footer>
      </section>
    </div>
  )
}

export default ErrorModal
