import { useEffect, useState } from 'react'
import './App.css'
import PostRequest from '../CRUD-implementation/post/postRequest.jsx'
import { createUser } from '../CRUD-implementation/post/createUser.js'
import { readUsers } from '../CRUD-implementation/read/readUsers.js'
import { updateUser } from '../CRUD-implementation/put/updateUser.js'
import EditUserModal from '../CRUD-implementation/put/EditUserModal.jsx'
import { deleteUser } from '../CRUD-implementation/delete/deleteUser.js'

function SolidIcon({ name }) {
  const icons = {
    'street-view': {
      width: 512,
      height: 512,
      paths: ['M256 0a64 64 0 1 1 0 128 64 64 0 1 1 0-128zM224 160l64 0c35.3 0 64 28.7 64 64l0 48c0 17.7-14.3 32-32 32l-1.8 0-11.1 99.5c-1.8 16.2-15.5 28.5-31.8 28.5l-38.7 0c-16.3 0-30-12.3-31.8-28.5l-11.1-99.5-1.8 0c-17.7 0-32-14.3-32-32l0-48c0-35.3 28.7-64 64-64zM412.4 400.2c-16.1-4.2-34.8-7.6-55.4-10.2l5.3-47.7c22.7 2.9 43.7 6.7 62.1 11.5 22.4 5.8 42.6 13.3 57.8 23.3 14.7 9.6 29.8 24.9 29.8 47s-15.1 37.4-29.8 47c-15.2 9.9-35.5 17.5-57.8 23.3-45.1 11.7-105.3 17.8-168.4 17.8s-123.3-6.1-168.4-17.8C65.2 488.4 45 480.9 29.8 471 15.1 461.4 0 446.1 0 424s15.1-37.4 29.8-47c15.2-9.9 35.5-17.5 57.8-23.3 18.5-4.8 39.5-8.6 62.1-11.5L155 390c-20.6 2.6-39.3 6.1-55.4 10.2-56.6 14.6-56.6 32.9 0 47.5 39.9 10.3 95.8 16.2 156.4 16.2s116.5-5.9 156.4-16.2c56.6-14.6 56.6-32.9 0-47.5z'],
    },
    'pen-to-square': {
      width: 512,
      height: 512,
      paths: ['M471.6 21.7c-21.9-21.9-57.3-21.9-79.2 0L368 46.1 465.9 144 490.3 119.6c21.9-21.9 21.9-57.3 0-79.2L471.6 21.7zm-299.2 220c-6.1 6.1-10.8 13.6-13.5 21.9l-29.6 88.8c-2.9 8.6-.6 18.1 5.8 24.6s15.9 8.7 24.6 5.8l88.8-29.6c8.2-2.7 15.7-7.4 21.9-13.5L432 177.9 334.1 80 172.4 241.7zM96 64C43 64 0 107 0 160L0 416c0 53 43 96 96 96l256 0c53 0 96-43 96-96l0-96c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 96c0 17.7-14.3 32-32 32L96 448c-17.7 0-32-14.3-32-32l0-256c0-17.7 14.3-32 32-32l96 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L96 64z'],
    },
    trash: {
      width: 448,
      height: 512,
      paths: ['M136.7 5.9L128 32 32 32C14.3 32 0 46.3 0 64S14.3 96 32 96l384 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-96 0-8.7-26.1C306.9-7.2 294.7-16 280.9-16L167.1-16c-13.8 0-26 8.8-30.4 21.9zM416 144L32 144 53.1 467.1C54.7 492.4 75.7 512 101 512L347 512c25.3 0 46.3-19.6 47.9-44.9L416 144z'],
    },
  }
  const icon = icons[name]

  return (
    <svg viewBox={`0 0 ${icon.width} ${icon.height}`} aria-hidden="true" focusable="false">
      {icon.paths.map((path) => <path key={path} d={path} fill="currentColor" />)}
    </svg>
  )
}

function normalizeUser(user) {
  const roleName = String(user.role || '').toLowerCase()
  const statusName = String(user.status || '').toLowerCase()

  return {
    ...user,
    role: roleName === 'admin' ? 'Admin' : roleName === 'editor' || roleName === 'moderator' ? 'Editor' : 'Viewer',
    status: statusName === 'active' ? 'Active' : 'Suspended',
    photo: user.avatar_url || user.image_url || user.image || user.avatar || user.photo || '',
  }
}

function App() {
  const [users, setUsers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [dataError, setDataError] = useState('')
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('All Roles')
  const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [deletingUser, setDeletingUser] = useState(null)
  const [selectedUser, setSelectedUser] = useState(null)
  const pageSize = 10

  useEffect(() => {
    if (!isRoleMenuOpen) return

    const closeRoleMenu = (event) => {
      if (event.key === 'Escape') setIsRoleMenuOpen(false)
    }
    const closeOnOutsideClick = (event) => {
      if (event.target instanceof Element && !event.target.closest('.role-filter')) setIsRoleMenuOpen(false)
    }

    window.addEventListener('keydown', closeRoleMenu)
    window.addEventListener('pointerdown', closeOnOutsideClick)
    return () => {
      window.removeEventListener('keydown', closeRoleMenu)
      window.removeEventListener('pointerdown', closeOnOutsideClick)
    }
  }, [isRoleMenuOpen])

  useEffect(() => {
    if (!selectedUser) return

    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setSelectedUser(null)
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [selectedUser])

  useEffect(() => {
    async function fetchData() {
      console.info('[Dashboard:FetchStarted]')
      console.info('[READ:Callback] Requesting readUsers()')
      const { data, error } = await readUsers()
      if (error) {
        console.error('[READ:CallbackFailed]', error)
        setDataError(error.message)
      } else {
        console.info('[READ:CallbackSuccess]', { rowCount: data?.length || 0, data })
        setUsers((data || []).map(normalizeUser))
      }
      setIsLoading(false)
    }

    fetchData()
  }, [])
  const roleCounts = {
    Admin: users.filter((user) => user.role === 'Admin').length,
    Editor: users.filter((user) => user.role === 'Editor').length,
    Viewer: users.filter((user) => user.role === 'Viewer').length,
  }
  const rolePercentages = (() => {
    if (!users.length) return { Admin: 0, Editor: 0, Viewer: 0 }

    const minimumVisibleShare = 6
    const values = {
      Admin: roleCounts.Admin > 0 ? minimumVisibleShare : 0,
      Editor: roleCounts.Editor > 0 ? minimumVisibleShare : 0,
      Viewer: roleCounts.Viewer > 0 ? minimumVisibleShare : 0,
    }

    const remainingShares = 100 - values.Admin - values.Editor - values.Viewer
    const exactShares = {
      Admin: (roleCounts.Admin / users.length) * remainingShares,
      Editor: (roleCounts.Editor / users.length) * remainingShares,
      Viewer: (roleCounts.Viewer / users.length) * remainingShares,
    }

    return {
      Admin: values.Admin + exactShares.Admin,
      Editor: values.Editor + exactShares.Editor,
      Viewer: values.Viewer + exactShares.Viewer,
    }
  })()

  const monthlySignups = Array.from({ length: 6 }, (_, index) => {
    const date = new Date()
    date.setDate(1)
    date.setMonth(date.getMonth() - (5 - index))
    const count = users.filter((user) => {
      const createdAt = user.created_at || user.createdAt
      if (!createdAt) return false
      const created = new Date(createdAt)
      return created.getFullYear() === date.getFullYear() && created.getMonth() === date.getMonth()
    }).length
    return {
      label: date.toLocaleDateString('en-US', { month: 'short' }),
      count,
    }
  })

  const maxSignups = Math.max(1, ...monthlySignups.map((month) => month.count))
  const signupPoints = monthlySignups.map((month, index) => {
    const cx = 12 + index * 57
    const cy = 81 - (month.count / maxSignups) * 74
    return { cx, cy, count: month.count }
  })

  const visibleUsers = users.filter((user) => {
    const matchesSearch = `${user.name} ${user.email}`.toLowerCase().includes(search.toLowerCase())
    const matchesRole = role === 'All Roles' || user.role === role
    return matchesSearch && matchesRole
  })

  const totalPages = Math.max(1, Math.ceil(visibleUsers.length / pageSize))
  const safeCurrentPage = Math.min(currentPage, totalPages)
  const firstVisibleIndex = (safeCurrentPage - 1) * pageSize
  const pagedUsers = visibleUsers.slice(firstVisibleIndex, firstVisibleIndex + pageSize)

  return (
    <main className="dashboard-shell">
      <aside className="sidebar">
        <h1 className="brand">Admin console</h1>
        <nav>
          <button className="nav-item active">Dashboard</button>
          <button className="nav-item">Products</button>
          <button className="nav-item">Orders</button>
          <button className="nav-item">Reports</button>
          <button className="nav-item">Settings</button>
        </nav>
      </aside>

      <section className="content">
        <header className="page-header">
          <div>
            <h2>User overview</h2>
            <p>Manage accounts, roles and access</p>
          </div>
          <button className="add-button" onClick={() => setIsCreateOpen(true)}>+ &nbsp;Add user</button>
        </header>

        <div className="stat-grid">
          <article className="stat-card">
            <div className="stat-label"><span className="dot active-dot" />Total users</div>
            <strong>{users.length}</strong>
          </article>
          <article className="stat-card">
            <div className="stat-label"><span className="dot active-dot" />Active</div>
            <strong>{users.filter((user) => user.status === 'Active').length}</strong>
          </article>
          <article className="stat-card">
            <div className="stat-label"><span className="dot suspended-dot" />Suspended</div>
            <strong>{users.filter((user) => user.status === 'Suspended').length}</strong>
          </article>
        </div>

        <div className="chart-grid">
          <article className="panel growth-panel chart-panel-enter growth-panel-enter">
            <h3>Sign-up growth</h3>
            <p className="panel-subtitle">July-December, last 6 data points</p>
            <div className="line-chart">
              <div className="y-label y-20">20</div>
              <div className="y-label y-10">10</div>
              <div className="y-label y-0">0</div>
              <svg viewBox="0 0 300 92" preserveAspectRatio="none" aria-label="Sign-up growth chart">
                <g className="grid-lines">
                  <line x1="0" y1="7" x2="300" y2="7" /><line x1="0" y1="44" x2="300" y2="44" /><line x1="0" y1="81" x2="300" y2="81" />
                </g>
                <polyline className="chart-line" points={signupPoints.map((point) => `${point.cx},${point.cy}`).join(' ')} />
                {signupPoints.map((point, index) => (
                  <g key={monthlySignups[index].label} className="chart-point-enter" style={{ '--point-index': index }}><circle className="chart-point" cx={point.cx} cy={point.cy} r="2.6" /><text x={point.cx + 4} y={point.cy - 4} className="chart-value">{point.count}</text></g>
                ))}
              </svg>
              <div className="month-labels">{monthlySignups.map((month) => <span key={month.label}>{month.label}</span>)}</div>
            </div>
          </article>

          <article className="panel role-panel chart-panel-enter role-panel-enter">
            <h3>Role mix</h3>
            <div className="role-donut">
              <svg viewBox="0 0 120 120" aria-label="Role mix chart">
                <circle className="donut-base" cx="60" cy="60" r="43" />
                <circle className="donut-admin" cx="60" cy="60" r="43" pathLength="100" strokeDasharray={`${rolePercentages.Admin} ${100 - rolePercentages.Admin}`} strokeDashoffset="0" />
                <circle className="donut-editor" cx="60" cy="60" r="43" pathLength="100" strokeDasharray={`${rolePercentages.Editor} ${100 - rolePercentages.Editor}`} strokeDashoffset={-rolePercentages.Admin} />
                <circle className="donut-viewer" cx="60" cy="60" r="43" pathLength="100" strokeDasharray={`${rolePercentages.Viewer} ${100 - rolePercentages.Viewer}`} strokeDashoffset={-(rolePercentages.Admin + rolePercentages.Editor)} />
                <text x="60" y="67" textAnchor="middle" className="donut-number">{users.length}</text>
              </svg>
              <div className="legend">
                <div><span className="legend-dot legend-admin" />Admin <b>{roleCounts.Admin}</b></div>
                <div><span className="legend-dot legend-editor" />Editor <b>{roleCounts.Editor}</b></div>
                <div><span className="legend-dot legend-viewer" />Viewer <b>{roleCounts.Viewer}</b></div>
              </div>
            </div>
          </article>
        </div>

        <article className="users-panel">
          <div className="table-toolbar">
            <div />
            <div className="toolbar-actions">
              <input value={search} onChange={(event) => {
                setSearch(event.target.value)
                setCurrentPage(1)
              }} placeholder="Search name or email" />
              <div className="role-filter">
                <button
                  type="button"
                  className="role-filter-button"
                  aria-haspopup="listbox"
                  aria-expanded={isRoleMenuOpen}
                  onClick={() => setIsRoleMenuOpen((open) => !open)}
                >
                  <span>{role}</span>
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
                </button>
                {isRoleMenuOpen && (
                  <div className="role-filter-menu" role="listbox" aria-label="Filter users by role">
                    {['All Roles', 'Admin', 'Editor', 'Viewer'].map((option) => {
                      const count = option === 'All Roles'
                        ? users.length
                        : users.filter((user) => user.role === option).length
                      return (
                        <button
                          type="button"
                          role="option"
                          aria-selected={role === option}
                          className={role === option ? 'active' : ''}
                          key={option}
                          onClick={() => {
                            setRole(option)
                            setCurrentPage(1)
                            setIsRoleMenuOpen(false)
                          }}
                        >
                          <span>{option}</span>
                          <b>{count}</b>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          <table>
            <thead>
              <tr><th className="check-col"><input type="checkbox" /></th><th>User</th><th>Role</th><th>Status</th><th className="actions-col">Actions</th></tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr><td colSpan="5" className="table-message">Loading users...</td></tr>
              )}
              {!isLoading && dataError && (
                <tr><td colSpan="5" className="table-message table-error">{dataError}</td></tr>
              )}
              {!isLoading && !dataError && visibleUsers.length === 0 && (
                <tr><td colSpan="5" className="table-message">No users found</td></tr>
              )}
              {!isLoading && pagedUsers.map((user) => (
                <tr key={user.email}>
                  <td className="check-col"><input type="checkbox" /></td>
                  <td><div className="user-info"><span className="avatar"><span>{user.initials || user.name?.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}</span>{user.photo && <img src={user.photo} alt={`${user.name} profile`} onError={(event) => { event.currentTarget.style.display = 'none' }} />}</span><div><strong>{user.name}</strong><small>{user.email}</small></div></div></td>
                  <td>{user.role}</td>
                  <td><span className={`status ${user.status.toLowerCase()}`}>{user.status}</span></td>
                  <td className="actions-col"><div className="row-actions"><button type="button" className="view-action" title="View user" aria-label={`View ${user.name}`} onClick={() => setSelectedUser(user)}><SolidIcon name="street-view" /></button><button type="button" className="edit-action" title="Edit user" aria-label={`Edit ${user.name}`} onClick={() => setEditingUser(user)}><SolidIcon name="pen-to-square" /></button><button type="button" className="delete" title="Delete user" aria-label={`Delete ${user.name}`} onClick={() => setDeletingUser(user)}><SolidIcon name="trash" /></button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="table-footer">
            <span>{visibleUsers.length === 0 ? 'Showing 0 users' : `Showing ${firstVisibleIndex + 1}-${Math.min(firstVisibleIndex + pageSize, visibleUsers.length)} of ${visibleUsers.length} users`}</span>
            <div className="pagination" aria-label="User table pagination">
              <button type="button" aria-label="Previous page" disabled={safeCurrentPage === 1} onClick={() => setCurrentPage(safeCurrentPage - 1)}>‹</button>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                <button
                  type="button"
                  key={page}
                  className={page === safeCurrentPage ? 'active' : ''}
                  aria-current={page === safeCurrentPage ? 'page' : undefined}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}
              <button type="button" aria-label="Next page" disabled={safeCurrentPage === totalPages} onClick={() => setCurrentPage(safeCurrentPage + 1)}>›</button>
            </div>
          </div>
        </article>
      </section>
      {selectedUser && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSelectedUser(null)
        }}>
          <section className="user-detail-modal" role="dialog" aria-modal="true" aria-labelledby="user-detail-title">
            <header className="detail-modal-header">
              <div>
                <span className="detail-eyebrow">User information</span>
                <h2 id="user-detail-title">Account details</h2>
              </div>
              <button className="modal-close" type="button" aria-label="Close user details" onClick={() => setSelectedUser(null)}>×</button>
            </header>

            <div className="detail-profile">
              <span className="detail-avatar">
                {selectedUser.photo
                  ? <img src={selectedUser.photo} alt={`${selectedUser.name} profile`} onError={(event) => { event.currentTarget.style.display = 'none' }} />
                  : selectedUser.initials || selectedUser.name?.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase()}
              </span>
              <div>
                <h3>{selectedUser.name || 'Unnamed user'}</h3>
                <p>{selectedUser.email || 'No email address'}</p>
              </div>
              <span className={`status ${selectedUser.status.toLowerCase()}`}>{selectedUser.status}</span>
            </div>

            <div className="detail-grid">
              <div className="detail-field"><span>Full name</span><strong>{selectedUser.name || '-'}</strong></div>
              <div className="detail-field"><span>Email address</span><strong>{selectedUser.email || '-'}</strong></div>
              <div className="detail-field"><span>Role</span><strong>{selectedUser.role || '-'}</strong></div>
              <div className="detail-field"><span>Status</span><strong>{selectedUser.status || '-'}</strong></div>
              <div className="detail-field"><span>Phone</span><strong>{selectedUser.phone || '-'}</strong></div>
              <div className="detail-field"><span>Country</span><strong>{selectedUser.country || '-'}</strong></div>
              <div className="detail-field detail-field-wide"><span>Subscription</span><strong>{selectedUser.subscription || 'Not assigned'}</strong></div>
              <div className="detail-field detail-field-wide"><span>Created</span><strong>{selectedUser.created_at ? new Date(selectedUser.created_at).toLocaleString() : '-'}</strong></div>
              <div className="detail-field detail-field-wide"><span>Last login</span><strong>{selectedUser.last_login ? new Date(selectedUser.last_login).toLocaleString() : 'Never'}</strong></div>
            </div>

            <footer className="detail-modal-actions">
              <button type="button" onClick={() => setSelectedUser(null)}>Close</button>
            </footer>
          </section>
        </div>
      )}

      {deletingUser && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setDeletingUser(null)
        }}>
          <section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="delete-user-title">
            <header className="confirm-modal-header">
              <div>
                <span className="confirm-icon" aria-hidden="true">!</span>
                <div>
                  <h2 id="delete-user-title">Delete user</h2>
                  <p>This action cannot be undone.</p>
                </div>
              </div>
              <button className="modal-close" type="button" aria-label="Close" onClick={() => setDeletingUser(null)}>×</button>
            </header>
            <div className="confirm-modal-body">
              <p>Are you sure you want to delete <strong>{deletingUser.name}</strong>?</p>
              <p className="confirm-email">{deletingUser.email}</p>
            </div>
            <footer className="confirm-modal-actions">
              <button type="button" className="cancel-button" onClick={() => setDeletingUser(null)}>Cancel</button>
              <button type="button" className="danger-button" onClick={async () => {
                console.info('[DELETE:CallbackStarted]', deletingUser)
                try {
                const result = await deleteUser(deletingUser)
                if (!result.success) {
                  console.error('[DELETE:CallbackFailed]', result.error)
                  setDataError(result.error)
                } else {
                  console.info('[DELETE:CallbackSuccess]', deletingUser)
                  setUsers((current) => current.filter((item) => (item.id || item.email) !== (deletingUser.id || deletingUser.email)))
                  setDataError('')
                }
                setDeletingUser(null)
                } catch (error) {
                  console.error('[DELETE:UnexpectedCallbackError]', error)
                  setDataError(error?.message || 'Unable to delete user.')
                  setDeletingUser(null)
                }
              }}>Delete user</button>
            </footer>
          </section>
        </div>
      )}

      <EditUserModal
        isOpen={Boolean(editingUser)}
        user={editingUser}
        onCancel={() => setEditingUser(null)}
        onSave={async (changes) => {
          console.info('[PUT:CallbackStarted]', { editingUser, changes })
          try {
          const { data, error } = await updateUser(editingUser, changes)
          if (error) {
            console.error('[PUT:CallbackFailed]', error)
            return { success: false, error }
          }

          setUsers((current) => current.map((item) => (
            (item.id && data[0]?.id ? item.id === data[0].id : item.email === editingUser.email)
              ? normalizeUser(data[0])
              : item
          )))
          console.info('[PUT:CallbackSuccess]', data)
          setEditingUser(null)
          setDataError('')
          return { success: true }
          } catch (error) {
            console.error('[PUT:UnexpectedCallbackError]', error)
            return { success: false, error: error?.message || 'Unable to update user.' }
          }
        }}
      />

      <PostRequest
        isOpen={isCreateOpen}
        onCancel={() => setIsCreateOpen(false)}
        onCreate={async (user) => {
          console.info('[POST:CallbackStarted]', user)
          const { data, error, warning: resultWarning } = await createUser(user)
          if (error) {
            console.error('[POST:CallbackFailed]', error)
            setDataError(error)
            return { success: false, error }
          }

          console.info('[POST:CallbackSuccess]', data)
          setUsers((current) => [...current, ...(data || []).map(normalizeUser)])
          setDataError(resultWarning)
          setIsCreateOpen(false)
          return { success: true, error: '', warning: resultWarning }
        }}
      />
    </main>
  )
}

export default App
