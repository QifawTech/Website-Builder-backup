import { useEffect, useState, useMemo } from 'react'
import { adminApi } from '../../api/adminApi'
import { useNotify } from '../../context/NotificationContext'
import Loader from '../../components/common/Loader'
import ErrorState from '../../components/common/ErrorState'
import Modal from '../../components/common/Modal'
import { formatDate } from '../../utils/formatDate'
import './manage-users.css'

/* ============================================================
   INTER FONT (scoped)
   ============================================================ */
const interStyle = {
  fontFamily:
    "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  fontFeatureSettings: "'cv02','cv03','cv04','cv11'",
  WebkitFontSmoothing: 'antialiased',
  MozOsxFontSmoothing: 'grayscale',
}
const headingStyle = {
  ...interStyle,
  fontWeight: 600,
  letterSpacing: '-0.02em',
}

/* ============================================================
   ICONS
   ============================================================ */
const IconSearch = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.5" y2="16.5" />
  </svg>
)
const IconFilter = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
  </svg>
)
const IconUsers = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
)
const IconEye = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
  </svg>
)
const IconEdit = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
)
const IconTrash = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <line x1="10" y1="11" x2="10" y2="17" /><line x1="14" y1="11" x2="14" y2="17" />
  </svg>
)
const IconCalendar = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
    <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" />
    <line x1="3" y1="10" x2="21" y2="10" />
  </svg>
)
const IconGlobe = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" /><line x1="3" y1="12" x2="21" y2="12" />
    <path d="M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18z" />
  </svg>
)
const IconChevronDown = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
)
const IconChevronLeft = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
)
const IconChevronRight = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
)
const IconSort = ({ size = 12 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="8 6 12 2 16 6" /><polyline points="16 18 12 22 8 18" />
    <line x1="12" y1="2" x2="12" y2="22" />
  </svg>
)

/* ============================================================
   ✅ PAGINATION HELPER
   ============================================================ */
const getPageNumbers = (current, total) => {
  const delta = 1
  const range = []
  const rangeWithDots = []
  let l

  for (let i = 1; i <= total; i++) {
    if (
      i === 1 ||
      i === total ||
      (i >= current - delta && i <= current + delta)
    ) {
      range.push(i)
    }
  }

  for (const i of range) {
    if (l) {
      if (i - l === 2) {
        rangeWithDots.push(l + 1)
      } else if (i - l !== 1) {
        rangeWithDots.push('...')
      }
    }
    rangeWithDots.push(i)
    l = i
  }

  return rangeWithDots
}

/* ============================================================
   HELPERS
   ============================================================ */
const CATEGORY_STYLES = {
  'gym': { color: '#7c3aed', bg: '#f5f3ff', icon: '💪' },
  'fitness': { color: '#7c3aed', bg: '#f5f3ff', icon: '💪' },
  'medical': { color: '#0284c7', bg: '#f0f9ff', icon: '🏥' },
  'medical and clinic': { color: '#0284c7', bg: '#f0f9ff', icon: '🏥' },
  'education': { color: '#db2777', bg: '#fdf2f8', icon: '🎓' },
  'photography': { color: '#d97706', bg: '#fffbeb', icon: '📷' },
  'salon': { color: '#059669', bg: '#ecfdf5', icon: '✂️' },
  'salon & spa': { color: '#059669', bg: '#ecfdf5', icon: '✂️' },
  'real estate': { color: '#ea580c', bg: '#fff7ed', icon: '🏠' },
  'portfolio': { color: '#0891b2', bg: '#ecfeff', icon: '💼' },
}
function getCategoryStyle(name) {
  const key = (name || '').toLowerCase().trim()
  return CATEGORY_STYLES[key] || {
    color: '#475569',
    bg: '#f1f5f9',
    icon: '📁',
  }
}

const AVATAR_COLORS = [
  { bg: '#eef2ff', text: '#4f46e5' },
  { bg: '#f5f3ff', text: '#7c3aed' },
  { bg: '#ecfeff', text: '#0891b2' },
  { bg: '#ecfdf5', text: '#059669' },
  { bg: '#fffbeb', text: '#d97706' },
  { bg: '#fdf2f8', text: '#db2777' },
  { bg: '#fff7ed', text: '#ea580c' },
  { bg: '#eff6ff', text: '#2563eb' },
]
function getAvatarColor(name) {
  const str = String(name || 'A')
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

function getWebsiteName(u) {
  const candidates = [
    u?.website_name, u?.website?.name, u?.website?.title,
    u?.websites?.[0]?.name, u?.form_data?.website_name,
    u?.form_data?.gym_name, u?.form_data?.salon_name,
    u?.form_data?.business_name, u?.form_data?.clinic_name,
    u?.form_data?.school_name, u?.form_data?.full_name,
    u?.form_data?.name,
  ]
  for (const c of candidates) {
    if (c && String(c).trim()) return String(c).trim()
  }
  return null
}

/* ============================================================
   MAIN
   ============================================================ */
export default function ManageUsers() {
  const notify = useNotify()
  const [users, setUsers] = useState([])
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [planFilter, setPlanFilter] = useState('all')
  const [actionLoadingId, setActionLoadingId] = useState(null)

  /* ✅ Pagination state */
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  /* -------- Modal state -------- */
  const [viewUser, setViewUser] = useState(null)
  const [editUser, setEditUser] = useState(null)
  const [editForm, setEditForm] = useState({ username: '', mobile: '', is_active: true })
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true); setError('')
    try {
      const [usersRes, paymentsRes] = await Promise.all([
        adminApi.users(),
        adminApi.payments?.().catch(() => null) || Promise.resolve(null),
      ])

      const usersList = usersRes?.data?.data?.users || []
      setUsers(usersList)

      const extractArray = (res) => {
        if (!res) return []
        const d = res.data?.data
        if (!d) return []
        if (Array.isArray(d)) return d
        if (Array.isArray(d.payments)) return d.payments
        if (Array.isArray(d.transactions)) return d.transactions
        if (Array.isArray(d.items)) return d.items
        if (Array.isArray(d.docs)) return d.docs
        for (const v of Object.values(d)) {
          if (Array.isArray(v)) return v
        }
        return []
      }
      setPayments(extractArray(paymentsRes))
    } catch (e) {
      const msg = e?.response?.data?.message || 'Failed to load users'
      setError(msg)
      notify.error(msg)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  /* ---------- Payment map ---------- */
  const paymentMap = useMemo(() => {
    const map = {}
    payments.forEach((p) => {
      const uid = p.user_id || p.user?.id || p.user?._id || p.userId
      if (!uid) return
      const key = String(uid)
      const existing = map[key]
      const status = String(p.status || '').toLowerCase()
      if (!existing || status === 'successful' || status === 'success') {
        map[key] = p
      }
    })
    return map
  }, [payments])

  const getPaymentForUser = (u) => {
    const uid = u.id || u._id
    if (!uid) return null
    return paymentMap[String(uid)] || payments.find((p) => {
      const pid = p.user_id || p.user?.id || p.user?._id || p.userId
      return pid && String(pid) === String(uid)
    }) || null
  }

  /* ---------- Toggle active ---------- */
  const toggleUser = async (user) => {
    setActionLoadingId(user.id)
    try {
      if (user.is_active) {
        await adminApi.deactivateUser(user.id)
      } else {
        await adminApi.activateUser(user.id)
      }
      setUsers((prev) =>
        prev.map((u) => u.id === user.id ? { ...u, is_active: !u.is_active } : u)
      )
      notify.success(`${user.username} ${user.is_active ? 'deactivated' : 'activated'}`)
    } catch (e) {
      notify.error(e?.response?.data?.message || 'Action failed')
    } finally {
      setActionLoadingId(null)
    }
  }

  /* ---------- View ---------- */
  const openView = (u) => setViewUser(u)

  /* ---------- Edit ---------- */
  const openEdit = (u) => {
    setEditUser(u)
    setEditForm({
      username: u.username || '',
      mobile: u.mobile || '',
      is_active: !!u.is_active,
    })
  }

  const saveEdit = async () => {
    if (!editForm.username.trim()) {
      notify.error('Username required')
      return
    }
    setSaving(true)
    try {
      const id = editUser.id || editUser._id
      await adminApi.updateUser(id, editForm)
      notify.success('User updated')
      setUsers((prev) =>
        prev.map((u) => (u.id || u._id) === id ? { ...u, ...editForm } : u)
      )
      setEditUser(null)
    } catch (e) {
      notify.error(e?.response?.data?.message || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  /* ---------- Stats ---------- */
  const stats = useMemo(() => {
    const total = users.length
    const active = users.filter((u) => u.is_active).length
    const inactive = total - active
    return { total, active, inactive }
  }, [users])

  /* ---------- Filter options ---------- */
  const categories = useMemo(() => {
    const set = new Set()
    users.forEach((u) => {
      if (u.category?.name) set.add(u.category.name)
    })
    return Array.from(set).sort()
  }, [users])

  const plans = useMemo(() => {
    const set = new Set()
    users.forEach((u) => {
      if (u.preferred_plan?.name) set.add(u.preferred_plan.name)
    })
    return Array.from(set).sort()
  }, [users])

  /* ---------- Filtered ---------- */
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return users.filter((u) => {
      if (statusFilter === 'active' && !u.is_active) return false
      if (statusFilter === 'inactive' && u.is_active) return false
      if (categoryFilter !== 'all' && (u.category?.name || '') !== categoryFilter) return false
      if (planFilter !== 'all' && (u.preferred_plan?.name || '') !== planFilter) return false
      if (!q) return true
      return (
        (u.username || '').toLowerCase().includes(q) ||
        (u.mobile || '').toLowerCase().includes(q) ||
        (u.category?.name || '').toLowerCase().includes(q)
      )
    })
  }, [users, query, statusFilter, categoryFilter, planFilter])

  /* ---------- ✅ Pagination math ---------- */
  const totalItems = filtered.length
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage))
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems)
  const paginated = filtered.slice(startIndex, endIndex)

  /* ---------- ✅ Auto reset to page 1 on filter/search change ---------- */
  useEffect(() => {
    setCurrentPage(1)
  }, [query, statusFilter, categoryFilter, planFilter, itemsPerPage])

  if (loading) return <Loader />
  if (error) return <ErrorState message={error} onRetry={load} />

  return (
    <div className="um2-root" style={interStyle}>
      {/* ---------- Page Head ---------- */}
      <div className="um2-head">
        <div>
          <h1 className="um2-title" style={headingStyle}>Users</h1>
          <p className="um2-sub">
            Manage your website builder users and their details
          </p>
        </div>

        <div className="um2-head-right">
          <div className="um2-tabs">
            <button
              type="button"
              className={`um2-tab ${statusFilter === 'all' ? 'is-active' : ''}`}
              onClick={() => setStatusFilter('all')}
            >
              All
              <span className="um2-tab-count">{stats.total}</span>
            </button>
            <button
              type="button"
              className={`um2-tab ${statusFilter === 'active' ? 'is-active' : ''}`}
              onClick={() => setStatusFilter('active')}
            >
              <span className="um2-dot is-green" />
              Active
              <span className="um2-tab-count">{stats.active}</span>
            </button>
            <button
              type="button"
              className={`um2-tab ${statusFilter === 'inactive' ? 'is-active' : ''}`}
              onClick={() => setStatusFilter('inactive')}
            >
              <span className="um2-dot is-red" />
              Inactive
              <span className="um2-tab-count">{stats.inactive}</span>
            </button>
          </div>
        </div>
      </div>

      {/* ---------- Unified Table & Filter Card ---------- */}
      <div className="um2-surface">
        {/* Filter Toolbar */}
        <div className="um2-toolbar">
          <div className="um2-search">
            <IconSearch size={15} />
            <input
              type="text"
              placeholder="Search by username, mobile, or category..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="um2-filters">
            <div className="um2-select-box">
              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <IconChevronDown size={13} />
            </div>

            <div className="um2-select-box">
              <select
                aria-label="Filter by plan"
                value={planFilter}
                onChange={(e) => setPlanFilter(e.target.value)}
              >
                <option value="all">All Plans</option>
                {plans.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
              <IconChevronDown size={13} />
            </div>

            <div className="um2-select-box">
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <IconChevronDown size={13} />
            </div>

            <button type="button" className="um2-filter-btn" title="More filters">
              <IconFilter size={15} />
            </button>
          </div>
        </div>

        {/* Content */}
        {filtered.length === 0 ? (
          <div className="um2-empty">
            <div className="um2-empty-ico"><IconSearch size={24} /></div>
            <div className="um2-empty-title">No users found</div>
            <div className="um2-empty-sub">
              {query || statusFilter !== 'all' || categoryFilter !== 'all' || planFilter !== 'all'
                ? 'Try adjusting your search or filters'
                : 'Users will appear here once they register'}
            </div>
          </div>
        ) : (
          <>
            {/* ==================== DESKTOP TABLE ==================== */}
            <div className="um2-table-wrap um2-desktop">
              <table className="um2-table">
                <thead>
                  <tr>
                    <th><span className="um2-th"><IconUsers size={12} /> User <IconSort size={10} /></span></th>
                    <th><span className="um2-th">Category <IconSort size={10} /></span></th>
                    <th><span className="um2-th">Plan <IconSort size={10} /></span></th>
                    <th><span className="um2-th"><IconGlobe size={12} /> Website <IconSort size={10} /></span></th>
                    <th><span className="um2-th">Payment <IconSort size={10} /></span></th>
                    <th><span className="um2-th">Status <IconSort size={10} /></span></th>
                    <th><span className="um2-th"><IconCalendar size={12} /> Joined <IconSort size={10} /></span></th>
                    <th className="um2-th-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((u) => {
                    const initial = (u.username || '?').charAt(0).toUpperCase()
                    const avatarColor = getAvatarColor(u.username)
                    const catName = u.category?.name || '—'
                    const catStyle = getCategoryStyle(catName)
                    const planName = u.preferred_plan?.name
                    const planPrice = u.preferred_plan?.price
                    const websiteName = getWebsiteName(u)
                    const payment = getPaymentForUser(u)
                    const payStatus = String(payment?.status || '').toLowerCase()
                    const isPaid = payStatus === 'successful' || payStatus === 'success'
                    const isPending = payStatus === 'pending'
                    const isActionLoading = actionLoadingId === u.id
                    const uid = u.id || u._id

                    return (
                      <tr key={uid}>
                        <td>
                          <div className="um2-user">
                            <div
                              className="um2-avatar"
                              style={{ background: avatarColor.bg, color: avatarColor.text }}
                            >
                              {initial}
                            </div>
                            <div className="um2-user-meta">
                              <div className="um2-uname">{u.username}</div>
                              <div className="um2-umobile">{u.mobile || '—'}</div>
                            </div>
                          </div>
                        </td>

                        <td>
                          {catName !== '—' ? (
                            <span
                              className="um2-cat"
                              style={{ background: catStyle.bg, color: catStyle.color }}
                            >
                              <span>{catStyle.icon}</span>
                              <span className="um2-cat-text">{catName}</span>
                            </span>
                          ) : (
                            <span className="um2-muted">—</span>
                          )}
                        </td>

                        <td>
                          {planName ? (
                            <span className="um2-plan">
                              <span className="um2-plan-name">{planName}</span>
                              {planPrice && <span className="um2-plan-price">· ₹{planPrice}</span>}
                            </span>
                          ) : (
                            <span className="um2-muted">—</span>
                          )}
                        </td>

                        <td>
                          {websiteName ? (
                            <div className="um2-site" title={websiteName}>
                              <IconGlobe size={12} />
                              <span className="um2-site-name">{websiteName}</span>
                            </div>
                          ) : (
                            <span className="um2-muted">—</span>
                          )}
                        </td>

                        <td>
                          {isPaid ? (
                            <span className="um2-pay is-paid">
                              Paid
                              {payment?.amount && (
                                <span className="um2-pay-amt">
                                  ₹{Number(payment.amount).toLocaleString('en-IN')}
                                </span>
                              )}
                            </span>
                          ) : isPending ? (
                            <span className="um2-pay is-pending">
                              <span className="um2-dot is-amber" />
                              Pending
                            </span>
                          ) : (
                            <span className="um2-muted">—</span>
                          )}
                        </td>

                        <td>
                          <span className={`um2-status ${u.is_active ? 'is-active' : 'is-inactive'}`}>
                            <span className={`um2-dot ${u.is_active ? 'is-green' : 'is-red'}`} />
                            {u.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>

                        <td>
                          <span className="um2-date">{formatDate(u.created_at)}</span>
                        </td>

                        <td className="um2-td-right">
                          <div className="um2-actions">
                            <button
                              type="button"
                              className="um2-act-btn"
                              title="View"
                              onClick={() => openView(u)}
                            >
                              <IconEye size={14} />
                            </button>

                            <button
                              type="button"
                              className="um2-act-btn"
                              title="Edit"
                              onClick={() => openEdit(u)}
                            >
                              <IconEdit size={14} />
                            </button>

                            <button
                              type="button"
                              className="um2-act-btn is-danger"
                              title={u.is_active ? 'Deactivate' : 'Activate'}
                              onClick={() => toggleUser(u)}
                              disabled={isActionLoading}
                            >
                              {isActionLoading ? <span className="um2-spinner" /> : <IconTrash size={14} />}
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* ==================== MOBILE CARDS ==================== */}
            <div className="um2-mobile">
              {paginated.map((u) => {
                const initial = (u.username || '?').charAt(0).toUpperCase()
                const avatarColor = getAvatarColor(u.username)
                const catName = u.category?.name || '—'
                const catStyle = getCategoryStyle(catName)
                const planName = u.preferred_plan?.name
                const planPrice = u.preferred_plan?.price
                const websiteName = getWebsiteName(u)
                const payment = getPaymentForUser(u)
                const payStatus = String(payment?.status || '').toLowerCase()
                const isPaid = payStatus === 'successful' || payStatus === 'success'
                const isPending = payStatus === 'pending'
                const isActionLoading = actionLoadingId === u.id
                const uid = u.id || u._id

                return (
                  <div key={uid} className="um2-mcard">
                    <div className="um2-mcard-head">
                      <div className="um2-user">
                        <div
                          className="um2-avatar"
                          style={{ background: avatarColor.bg, color: avatarColor.text }}
                        >
                          {initial}
                        </div>
                        <div className="um2-user-meta">
                          <div className="um2-uname">{u.username}</div>
                          <div className="um2-umobile">{u.mobile || '—'}</div>
                        </div>
                      </div>
                      <span className={`um2-status ${u.is_active ? 'is-active' : 'is-inactive'}`}>
                        <span className={`um2-dot ${u.is_active ? 'is-green' : 'is-red'}`} />
                        {u.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <div className="um2-mcard-grid">
                      <div className="um2-mcell">
                        <span className="um2-mlabel">Category</span>
                        {catName !== '—' ? (
                          <span
                            className="um2-cat"
                            style={{ background: catStyle.bg, color: catStyle.color }}
                          >
                            <span>{catStyle.icon}</span>
                            <span className="um2-cat-text">{catName}</span>
                          </span>
                        ) : <span className="um2-muted">—</span>}
                      </div>

                      <div className="um2-mcell">
                        <span className="um2-mlabel">Plan</span>
                        {planName ? (
                          <span className="um2-plan">
                            <span className="um2-plan-name">{planName}</span>
                            {planPrice && <span className="um2-plan-price">· ₹{planPrice}</span>}
                          </span>
                        ) : <span className="um2-muted">—</span>}
                      </div>

                      <div className="um2-mcell">
                        <span className="um2-mlabel">Website</span>
                        {websiteName ? (
                          <span className="um2-site" title={websiteName}>
                            <IconGlobe size={12} />
                            <span className="um2-site-name">{websiteName}</span>
                          </span>
                        ) : <span className="um2-muted">—</span>}
                      </div>

                      <div className="um2-mcell">
                        <span className="um2-mlabel">Payment</span>
                        {isPaid ? (
                          <span className="um2-pay is-paid">
                            Paid
                            {payment?.amount && (
                              <span className="um2-pay-amt">
                                ₹{Number(payment.amount).toLocaleString('en-IN')}
                              </span>
                            )}
                          </span>
                        ) : isPending ? (
                          <span className="um2-pay is-pending">
                            <span className="um2-dot is-amber" />
                            Pending
                          </span>
                        ) : <span className="um2-muted">—</span>}
                      </div>
                    </div>

                    <div className="um2-mcard-foot">
                      <span className="um2-date">
                        <IconCalendar size={12} /> {formatDate(u.created_at)}
                      </span>
                      <div className="um2-actions">
                        <button type="button" className="um2-act-btn" title="View" onClick={() => openView(u)}>
                          <IconEye size={15} />
                        </button>
                        <button type="button" className="um2-act-btn" title="Edit" onClick={() => openEdit(u)}>
                          <IconEdit size={15} />
                        </button>
                        <button
                          type="button"
                          className="um2-act-btn is-danger"
                          title={u.is_active ? 'Deactivate' : 'Activate'}
                          onClick={() => toggleUser(u)}
                          disabled={isActionLoading}
                        >
                          {isActionLoading ? <span className="um2-spinner" /> : <IconTrash size={15} />}
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        {/* ============================================================
            ✅ PAGINATION
            ============================================================ */}
        {totalItems > 0 && (
          <div className="um2-pagination">
            <div className="um2-pag-left">
              <span className="um2-pag-info">
                Showing <strong>{startIndex + 1}</strong>–<strong>{endIndex}</strong> of{' '}
                <strong>{totalItems}</strong> users
              </span>

              <div className="um2-pag-size">
                <label>Rows:</label>
                <select
                  value={itemsPerPage}
                  onChange={(e) => setItemsPerPage(Number(e.target.value))}
                  style={interStyle}
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>
            </div>

            <div className="um2-pag-right">
              <button
                type="button"
                className="um2-pag-btn"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                aria-label="Previous page"
              >
                <IconChevronLeft size={14} />
              </button>

              <div className="um2-pag-nums">
                {getPageNumbers(currentPage, totalPages).map((p, idx) =>
                  p === '...' ? (
                    <span key={`dots-${idx}`} className="um2-pag-dots">…</span>
                  ) : (
                    <button
                      type="button"
                      key={p}
                      className={`um2-pag-num ${currentPage === p ? 'is-active' : ''}`}
                      onClick={() => setCurrentPage(p)}
                    >
                      {p}
                    </button>
                  )
                )}
              </div>

              <button
                type="button"
                className="um2-pag-btn"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                aria-label="Next page"
              >
                <IconChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ==================== VIEW MODAL ==================== */}
      <Modal
        open={!!viewUser}
        onClose={() => setViewUser(null)}
        title="User Details"
        footer={
          <button className="btn btn-primary" onClick={() => setViewUser(null)}>
            Close
          </button>
        }
      >
        {viewUser && (
          <div className="um2-modal-list">
            <div className="um2-modal-row">
              <span className="um2-modal-label">Username</span>
              <span className="um2-modal-val">{viewUser.username}</span>
            </div>
            <div className="um2-modal-row">
              <span className="um2-modal-label">Mobile</span>
              <span className="um2-modal-val">{viewUser.mobile || '—'}</span>
            </div>
            <div className="um2-modal-row">
              <span className="um2-modal-label">Category</span>
              <span className="um2-modal-val">{viewUser.category?.name || '—'}</span>
            </div>
            <div className="um2-modal-row">
              <span className="um2-modal-label">Plan</span>
              <span className="um2-modal-val">{viewUser.preferred_plan?.name || '—'}</span>
            </div>
            <div className="um2-modal-row">
              <span className="um2-modal-label">Website</span>
              <span className="um2-modal-val">{getWebsiteName(viewUser) || '—'}</span>
            </div>
            <div className="um2-modal-row">
              <span className="um2-modal-label">Status</span>
              <span className="um2-modal-val">
                <span className={`um2-status ${viewUser.is_active ? 'is-active' : 'is-inactive'}`}>
                  <span className={`um2-dot ${viewUser.is_active ? 'is-green' : 'is-red'}`} />
                  {viewUser.is_active ? 'Active' : 'Inactive'}
                </span>
              </span>
            </div>
            <div className="um2-modal-row">
              <span className="um2-modal-label">Joined</span>
              <span className="um2-modal-val">{formatDate(viewUser.created_at)}</span>
            </div>
          </div>
        )}
      </Modal>

      {/* ==================== EDIT MODAL ==================== */}
      <Modal
        open={!!editUser}
        onClose={() => setEditUser(null)}
        title="Edit User"
        footer={
          <>
            <button className="btn btn-outline" onClick={() => setEditUser(null)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={saveEdit} disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Username <span className="req">*</span></label>
          <input
            className="form-control"
            value={editForm.username}
            onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Mobile</label>
          <input
            className="form-control"
            value={editForm.mobile}
            onChange={(e) => setEditForm({ ...editForm, mobile: e.target.value })}
            placeholder="+91 ..."
          />
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, fontWeight: 500, color: '#334155' }}>
          <input
            type="checkbox"
            checked={editForm.is_active}
            onChange={(e) => setEditForm({ ...editForm, is_active: e.target.checked })}
          />
          Active
        </label>
      </Modal>

      {/* ============ MODERN SCOPED UI STYLES ============ */}
      <style>{`
        .um2-root {
          max-width: 1400px;
          margin: 0 auto;
          padding: 4px 0 28px;
          color: #0f172a;
        }

        /* Head */
        .um2-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 18px;
          flex-wrap: wrap;
        }
        .um2-title {
          font-size: 21px;
          color: #0f172a;
          margin: 0 0 3px;
          line-height: 1.25;
        }
        .um2-sub {
          font-size: 13px;
          color: #64748b;
          margin: 0;
          font-weight: 400;
        }
        .um2-head-right {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        /* Segmented Tabs */
        .um2-tabs {
          display: inline-flex;
          align-items: center;
          background: #f1f5f9;
          padding: 3px;
          border-radius: 10px;
          border: 1px solid #e2e8f0;
          gap: 2px;
        }
        .um2-tab {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border: none;
          background: transparent;
          border-radius: 7px;
          font-size: 12.5px;
          font-weight: 500;
          color: #475569;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.16s ease;
        }
        .um2-tab:hover { color: #0f172a; }
        .um2-tab.is-active {
          background: #ffffff;
          color: #0f172a;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
        }
        .um2-tab-count {
          font-size: 11px;
          font-weight: 600;
          color: #64748b;
          background: #e2e8f0;
          padding: 1px 6px;
          border-radius: 999px;
          font-variant-numeric: tabular-nums;
        }
        .um2-tab.is-active .um2-tab-count {
          background: #eef2ff;
          color: #4f46e5;
        }

        /* Unified Surface Card */
        .um2-surface {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.03);
        }

        /* Toolbar */
        .um2-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 14px 16px;
          border-bottom: 1px solid #f1f5f9;
          flex-wrap: wrap;
        }
        .um2-search {
          flex: 1;
          min-width: 220px;
          max-width: 360px;
          display: flex;
          align-items: center;
          gap: 8px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 9px;
          padding: 0 12px;
          height: 36px;
          color: #94a3b8;
          transition: border-color 0.16s ease, background 0.16s ease;
        }
        .um2-search:focus-within {
          background: #ffffff;
          border-color: #6366f1;
          color: #4f46e5;
        }
        .um2-search input {
          border: none;
          outline: none;
          background: transparent;
          width: 100%;
          font-size: 13px;
          color: #0f172a;
          font-family: inherit;
        }
        .um2-search input::placeholder { color: #94a3b8; }

        .um2-filters {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .um2-select-box {
          position: relative;
          display: inline-flex;
          align-items: center;
        }
        .um2-select-box select {
          appearance: none;
          height: 36px;
          padding: 0 28px 0 11px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 9px;
          font-size: 12.5px;
          font-weight: 500;
          color: #334155;
          font-family: inherit;
          cursor: pointer;
          outline: none;
          transition: border-color 0.15s ease;
        }
        .um2-select-box select:hover,
        .um2-select-box select:focus {
          border-color: #cbd5e1;
        }
        .um2-select-box svg {
          position: absolute;
          right: 9px;
          pointer-events: none;
          color: #64748b;
        }
        .um2-filter-btn {
          width: 36px;
          height: 36px;
          border-radius: 9px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          color: #64748b;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .um2-filter-btn:hover {
          background: #f8fafc;
          color: #0f172a;
        }

        /* Desktop Table */
        .um2-table-wrap {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }
        .um2-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12.5px;
        }
        .um2-table thead th {
          text-align: left;
          font-size: 10.5px;
          font-weight: 600;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          color: #64748b;
          background: #f8fafc;
          padding: 10px 12px;
          border-bottom: 1px solid #e2e8f0;
          white-space: nowrap;
        }
        .um2-th {
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }
        .um2-th-right, .um2-td-right { text-align: right !important; }
        .um2-table tbody td {
          padding: 11px 12px;
          border-bottom: 1px solid #f1f5f9;
          vertical-align: middle;
          white-space: nowrap;
        }
        .um2-table tbody tr:last-child td { border-bottom: none; }
        .um2-table tbody tr { transition: background 0.14s ease; }
        .um2-table tbody tr:hover td { background: #f8fafc; }

        /* Cells */
        .um2-user {
          display: inline-flex;
          align-items: center;
          gap: 10px;
        }
        .um2-avatar {
          width: 32px;
          height: 32px;
          border-radius: 9px;
          font-size: 12.5px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .um2-user-meta { display: flex; flex-direction: column; gap: 1px; }
        .um2-uname { font-size: 13px; font-weight: 500; color: #0f172a; line-height: 1.25; }
        .um2-umobile { font-size: 11.5px; color: #94a3b8; font-variant-numeric: tabular-nums; }

        .um2-cat {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 11.5px;
          font-weight: 500;
          padding: 3px 9px;
          border-radius: 999px;
          max-width: 150px;
        }
        .um2-cat-text {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .um2-plan {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 11.5px;
          font-weight: 500;
          color: #334155;
          background: #f1f5f9;
          padding: 3px 8px;
          border-radius: 6px;
        }
        .um2-plan-price { color: #64748b; font-variant-numeric: tabular-nums; }

        .um2-site {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          color: #475569;
          max-width: 145px;
        }
        .um2-site svg { flex-shrink: 0; color: #94a3b8; }
        .um2-site-name {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 12.5px;
        }

        .um2-pay {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 11.5px;
          font-weight: 500;
          padding: 3px 8px;
          border-radius: 6px;
          font-variant-numeric: tabular-nums;
        }
        .um2-pay.is-paid { background: #ecfdf5; color: #059669; }
        .um2-pay.is-pending { background: #fffbeb; color: #d97706; }
        .um2-pay-amt {
          font-weight: 600;
          padding-left: 5px;
          border-left: 1px solid rgba(5, 150, 105, 0.25);
        }

        .um2-status {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 11.5px;
          font-weight: 500;
          padding: 3px 9px;
          border-radius: 999px;
        }
        .um2-status.is-active { background: #ecfdf5; color: #059669; }
        .um2-status.is-inactive { background: #fef2f2; color: #dc2626; }

        .um2-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .um2-dot.is-green { background: #10b981; }
        .um2-dot.is-red { background: #ef4444; }
        .um2-dot.is-amber { background: #f59e0b; }

        .um2-date {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 12px;
          color: #64748b;
          font-variant-numeric: tabular-nums;
        }
        .um2-muted { color: #cbd5e1; }

        /* Actions */
        .um2-actions {
          display: inline-flex;
          align-items: center;
          justify-content: flex-end;
          gap: 5px;
        }
        .um2-act-btn {
          width: 30px;
          height: 30px;
          border-radius: 7px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          color: #475569;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.14s ease;
        }
        .um2-act-btn:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
          color: #0f172a;
        }
        .um2-act-btn.is-danger:hover {
          background: #fef2f2;
          border-color: #fecaca;
          color: #dc2626;
        }
        .um2-act-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .um2-spinner {
          width: 12px; height: 12px;
          border: 2px solid #cbd5e1;
          border-top-color: #4f46e5;
          border-radius: 50%;
          animation: um2spin 0.6s linear infinite;
        }
        @keyframes um2spin { to { transform: rotate(360deg); } }

        /* Empty */
        .um2-empty {
          padding: 48px 20px;
          text-align: center;
        }
        .um2-empty-ico {
          width: 48px; height: 48px;
          margin: 0 auto 12px;
          border-radius: 12px;
          background: #f1f5f9;
          color: #94a3b8;
          display: flex; align-items: center; justify-content: center;
        }
        .um2-empty-title { font-size: 14.5px; font-weight: 600; color: #0f172a; margin-bottom: 4px; }
        .um2-empty-sub { font-size: 12.5px; color: #64748b; }

        /* Pagination */
        .um2-pagination {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 16px;
          border-top: 1px solid #f1f5f9;
          background: #fafbfc;
          flex-wrap: wrap;
        }
        .um2-pag-left {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
        }
        .um2-pag-info {
          font-size: 12.5px;
          color: #64748b;
          font-variant-numeric: tabular-nums;
        }
        .um2-pag-info strong { color: #0f172a; font-weight: 600; }
        .um2-pag-size {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: #64748b;
        }
        .um2-pag-size select {
          height: 30px;
          padding: 0 8px;
          border: 1px solid #e2e8f0;
          border-radius: 7px;
          background: #ffffff;
          color: #0f172a;
          font-size: 12px;
          font-weight: 500;
          cursor: pointer;
        }
        .um2-pag-right {
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .um2-pag-nums {
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        .um2-pag-btn, .um2-pag-num {
          min-width: 30px;
          height: 30px;
          padding: 0 8px;
          border-radius: 7px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          color: #475569;
          font-size: 12px;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.14s ease;
        }
        .um2-pag-btn:hover:not(:disabled),
        .um2-pag-num:hover:not(.is-active) {
          background: #f1f5f9;
          color: #0f172a;
        }
        .um2-pag-num.is-active {
          background: #4f46e5;
          border-color: #4f46e5;
          color: #ffffff;
        }
        .um2-pag-btn:disabled { opacity: 0.45; cursor: not-allowed; }
        .um2-pag-dots { padding: 0 4px; color: #94a3b8; font-size: 12px; }

        /* Modal View */
        .um2-modal-list { display: flex; flex-direction: column; gap: 10px; }
        .um2-modal-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding-bottom: 10px;
          border-bottom: 1px solid #f1f5f9;
          font-size: 13px;
        }
        .um2-modal-row:last-child { border-bottom: none; padding-bottom: 0; }
        .um2-modal-label { color: #64748b; font-weight: 500; }
        .um2-modal-val { color: #0f172a; font-weight: 500; text-align: right; }

        /* Mobile Cards */
        .um2-mobile { display: none; padding: 12px; flex-direction: column; gap: 10px; }
        .um2-mcard {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 13px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .um2-mcard-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .um2-mcard-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          background: #f8fafc;
          border-radius: 9px;
          padding: 10px;
        }
        .um2-mcell {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 4px;
          min-width: 0;
        }
        .um2-mlabel {
          font-size: 10.5px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: #94a3b8;
        }
        .um2-mcard-foot {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding-top: 10px;
          border-top: 1px solid #f1f5f9;
        }

        /* Responsive */
        @media (max-width: 900px) {
          .um2-toolbar { flex-direction: column; align-items: stretch; }
          .um2-search { max-width: none; }
          .um2-filters { width: 100%; }
          .um2-select-box { flex: 1; min-width: 120px; }
          .um2-select-box select { width: 100%; }
        }
        @media (max-width: 768px) {
          .um2-desktop { display: none; }
          .um2-mobile { display: flex; }
          .um2-head-right { width: 100%; }
          .um2-tabs { width: 100%; justify-content: space-between; }
          .um2-tab { flex: 1; justify-content: center; padding: 6px 8px; }
          .um2-pagination { flex-direction: column; align-items: stretch; }
          .um2-pag-left, .um2-pag-right { justify-content: space-between; }
        }
        @media (max-width: 480px) {
          .um2-title { font-size: 19px; }
          .um2-mcard-grid { grid-template-columns: 1fr; gap: 8px; }
        }
      `}</style>
    </div>
  )
}