import { useEffect, useState, useMemo, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { adminApi } from '../../api/adminApi'
import { useAuth } from '../../context/AuthContext'
import { useNotify } from '../../context/NotificationContext'
import Loader from '../../components/common/Loader'
import ErrorState from '../../components/common/ErrorState'
import { formatDate } from '../../utils/formatDate'
import {
  IconUsers, IconWebsite, IconPayment, IconCurrency,
  IconTrend, IconClock, IconCheck, IconGlobe,
} from '../../components/admin/Icons'

// 👇 Inter font (scoped)
const interStyle = {
  fontFamily:
    "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  fontFeatureSettings: "'cv02','cv03','cv04','cv11'",
  WebkitFontSmoothing: 'antialiased',
  MozOsxFontSmoothing: 'grayscale',
}

const COLUMN_COLORS = [
  '#4f46e5',
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#8b5cf6',
  '#14b8a6',
  '#ef4444',
]

/* ✅ Module-level deduplication & short TTL cache (prevents StrictMode double-fetch) */
const DASHBOARD_CACHE_TTL_MS = 30_000
let dashboardCache = { data: null, ts: 0, promise: null }

const extractArray = (res, ...keys) => {
  if (!res) return []
  const d = res.data?.data
  if (!d) return []
  for (const k of keys) {
    if (Array.isArray(d[k])) return d[k]
    if (Array.isArray(d?.[k]?.docs)) return d[k].docs
  }
  for (const v of Object.values(d)) {
    if (Array.isArray(v)) return v
  }
  return []
}

const fetchDashboardBundle = async () => {
  const [
    dashRes,
    usersRes,
    paymentsSuccessRes,
    websitesRes,
    allPaymentsRes,
    categoriesRes,
  ] = await Promise.all([
    adminApi.dashboard(),
    adminApi.users(),
    adminApi.payments({ status: 'successful' }),
    adminApi.websites?.().catch(() => null) || Promise.resolve(null),
    adminApi.payments?.().catch(() => null) || Promise.resolve(null),
    adminApi.categories?.().catch(() => null) || Promise.resolve(null),
  ])

  const usersList = usersRes.data?.data?.users || []
  const successPayments = paymentsSuccessRes.data?.data?.payments || []

  return {
    stats: dashRes.data?.data?.stats || {},
    recentUsers: usersList.slice(0, 5),
    allUsers: usersList,
    recentPayments: successPayments.slice(0, 5),
    allWebsites: extractArray(websitesRes, 'websites', 'sites', 'items'),
    allPayments: extractArray(allPaymentsRes, 'payments', 'transactions', 'items'),
    allCategories: extractArray(categoriesRes, 'categories', 'items'),
  }
}

export default function AdminDashboard() {
  const { user } = useAuth()
  const notify = useNotify()
  const [stats, setStats] = useState(() => dashboardCache.data?.stats || null)
  const [recentUsers, setRecentUsers] = useState(() => dashboardCache.data?.recentUsers || [])
  const [recentPayments, setRecentPayments] = useState(() => dashboardCache.data?.recentPayments || [])
  const [allWebsites, setAllWebsites] = useState(() => dashboardCache.data?.allWebsites || [])
  const [allPayments, setAllPayments] = useState(() => dashboardCache.data?.allPayments || [])
  const [allCategories, setAllCategories] = useState(() => dashboardCache.data?.allCategories || [])
  const [allUsers, setAllUsers] = useState(() => dashboardCache.data?.allUsers || [])
  const [loading, setLoading] = useState(() => !dashboardCache.data)
  const [syncing, setSyncing] = useState(false)
  const [error, setError] = useState('')
  const mountedRef = useRef(true)

  // Spotlight focus states (UI only)
  const [selectedCat, setSelectedCat] = useState(null)
  const [selectedPlan, setSelectedPlan] = useState(null)

  const applyBundle = useCallback((bundle) => {
    if (!mountedRef.current || !bundle) return
    setStats(bundle.stats)
    setRecentUsers(bundle.recentUsers)
    setAllUsers(bundle.allUsers)
    setRecentPayments(bundle.recentPayments)
    setAllWebsites(bundle.allWebsites)
    setAllPayments(bundle.allPayments)
    setAllCategories(bundle.allCategories)
  }, [])

  const load = useCallback(async (forceRefresh = false) => {
    const nowTs = Date.now()
    const hasFreshCache =
      !forceRefresh &&
      dashboardCache.data &&
      nowTs - dashboardCache.ts < DASHBOARD_CACHE_TTL_MS

    if (hasFreshCache) {
      applyBundle(dashboardCache.data)
      setLoading(false)
      setError('')
      return
    }

    if (!dashboardCache.data) {
      setLoading(true)
    } else {
      setSyncing(true)
    }
    setError('')

    try {
      if (!dashboardCache.promise || forceRefresh) {
        dashboardCache.promise = fetchDashboardBundle()
          .then((bundle) => {
            dashboardCache.data = bundle
            dashboardCache.ts = Date.now()
            return bundle
          })
          .finally(() => {
            dashboardCache.promise = null
          })
      }

      const bundle = await dashboardCache.promise
      applyBundle(bundle)
    } catch (e) {
      if (!mountedRef.current) return
      const msg = e?.response?.data?.message || 'Failed to load dashboard'
      if (!dashboardCache.data) setError(msg)
      notify.push(msg, 'error')
    } finally {
      if (mountedRef.current) {
        setLoading(false)
        setSyncing(false)
      }
    }
  }, [applyBundle, notify])

  useEffect(() => {
    mountedRef.current = true
    load(false)
    return () => {
      mountedRef.current = false
    }
  }, [load])

  /* Chart 1: Websites by Category */
  const categoryChartData = useMemo(() => {
    const groups = {}

    const resolveCategoryName = (w) => {
      if (w?.category?.name) return w.category.name
      if (w?.category_name) return w.category_name
      if (w?.form_data?.category?.name) return w.form_data.category.name
      if (w?.form_data?.category_name) return w.form_data.category_name

      const catId =
        w?.category_id ||
        w?.category?.id ||
        w?.category?._id ||
        w?.form_data?.category_id
      if (catId && allCategories.length) {
        const found = allCategories.find(
          (c) => (c.id || c._id) === catId
        )
        if (found) return found.name
      }
      return null
    }

    allWebsites.forEach((w) => {
      const name = resolveCategoryName(w)
      if (name) {
        groups[name] = (groups[name] || 0) + 1
      }
    })

    if (Object.keys(groups).length === 0 && allUsers.length) {
      allUsers.forEach((u) => {
        const name =
          u?.category?.name ||
          u?.category_name ||
          (u?.category_id && allCategories.find(
            (c) => (c.id || c._id) === u.category_id
          )?.name)
        if (name) groups[name] = (groups[name] || 0) + 1
      })
    }

    return Object.entries(groups)
      .sort((a, b) => b[1] - a[1])
      .map(([label, value]) => ({ label, value }))
  }, [allWebsites, allUsers, allCategories])

  /* Chart 2: Payments by Plan */
  const planChartData = useMemo(() => {
    const groups = {}
    const source = allPayments.length ? allPayments : recentPayments
    source
      .filter((p) => p.status === 'successful' || p.status === 'success')
      .forEach((p) => {
        const plan = p.plan_name || p.plan || p.pricing_plan_name || 'Unknown'
        groups[plan] = (groups[plan] || 0) + 1
      })
    return Object.entries(groups)
      .sort((a, b) => b[1] - a[1])
      .map(([label, value]) => ({ label, value }))
  }, [allPayments, recentPayments])

  if (loading) return <Loader />
  if (error) return <ErrorState message={error} onRetry={() => load(true)} />

  const safeStats = stats || {}
  const now = new Date()
  const dayLabel = now.toLocaleDateString('en-IN', { weekday: 'long' })
  const dateLabel = now.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
  const adminName = user?.username || 'Admin'
  const adminRole = String(user?.role || 'super_admin').replace(/_/g, ' ')
  const adminInitial = adminName.charAt(0).toUpperCase()

  const paymentRate = safeStats.total_payments
    ? Math.round(
        ((safeStats.total_payments - (safeStats.pending_payments || 0)) /
          safeStats.total_payments) *
          100
      )
    : 0

  const totalCatCount = categoryChartData.reduce((s, d) => s + d.value, 0)
  const maxCatVal = categoryChartData.length
    ? Math.max(...categoryChartData.map((d) => d.value))
    : 1

  const totalPlanCount = planChartData.reduce((s, d) => s + d.value, 0)

  const rateRadius = 26
  const rateCirc = 2 * Math.PI * rateRadius
  const rateOffset = rateCirc - (paymentRate / 100) * rateCirc

  const kpiItems = [
    { label: 'Total Users', value: safeStats.total_users ?? 0, Icon: IconUsers, accent: '#4f46e5' },
    { label: 'Active Users', value: safeStats.active_users ?? 0, Icon: IconCheck, accent: '#10b981' },
    { label: 'Total Websites', value: safeStats.total_websites ?? 0, Icon: IconWebsite, accent: '#0ea5e9' },
    { label: 'Published Sites', value: safeStats.published_websites ?? 0, Icon: IconGlobe, accent: '#8b5cf6' },
    { label: 'Total Payments', value: safeStats.total_payments ?? 0, Icon: IconPayment, accent: '#f59e0b' },
    { label: 'Pending Payments', value: safeStats.pending_payments ?? 0, Icon: IconClock, accent: '#ef4444' },
  ]

  return (
    <div className="ad3-root" style={interStyle}>
      {/* ---------- Executive Topbar with Day, Date & Admin Profile ---------- */}
      <div className="ad3-topbar">
        <div className="ad3-title-col">
          <h1 className="ad3-title">Analytics Overview</h1>
          <p className="ad3-sub">Track platform growth, websites, and revenue performance</p>
        </div>

        <div className="ad3-topbar-right">
          {/* Day & Date Badge */}
          <div className="ad3-cal-chip" title={`${dayLabel}, ${dateLabel}`}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span className="ad3-day-txt">{dayLabel},</span>
            <span className="ad3-date-txt">{dateLabel}</span>
          </div>

          {/* Admin Profile Pill */}
          <Link to="/admin/settings" className="ad3-profile-chip" title="Account & Settings">
            <span className="ad3-profile-av">{adminInitial}</span>
            <span className="ad3-profile-meta">
              <span className="ad3-profile-name">{adminName}</span>
              <span className="ad3-profile-role">{adminRole}</span>
            </span>
          </Link>

          <button className="ad3-refresh" onClick={() => load(true)} type="button" disabled={syncing}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 4 23 10 17 10" />
              <polyline points="1 20 1 14 7 14" />
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
            </svg>
            <span>{syncing ? 'Syncing...' : 'Sync Data'}</span>
          </button>
        </div>
      </div>

      {/* ---------- Asymmetric Bento KPI Section ---------- */}
      <div className="ad3-bento">
        {/* Left: Revenue + Payment Rate Spotlight */}
        <div className="ad3-rev-card">
          <div className="ad3-rev-top">
            <span className="ad3-rev-chip">
              <IconCurrency />
              Total Revenue
            </span>
            <span className="ad3-trend-chip">
              <IconTrend />
              {paymentRate}% success
            </span>
          </div>

          <div className="ad3-rev-main">
            <div>
              <div className="ad3-rev-num">
                ₹{Number(safeStats.revenue ?? 0).toLocaleString('en-IN')}
              </div>
              <p className="ad3-rev-caption">
                Across {safeStats.total_payments ?? 0} total transactions
              </p>
            </div>

            {/* Circular SVG Payment Rate Gauge */}
            <div className="ad3-mini-ring" title={`Payment Rate: ${paymentRate}%`}>
              <svg width="64" height="64" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r={rateRadius} fill="none" stroke="#e2e8f0" strokeWidth="5.5" />
                <circle
                  cx="32"
                  cy="32"
                  r={rateRadius}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeDasharray={rateCirc}
                  strokeDashoffset={rateOffset}
                  transform="rotate(-90 32 32)"
                />
              </svg>
              <span className="ad3-mini-ring-val">{paymentRate}%</span>
            </div>
          </div>
        </div>

        {/* Right: 6-Tile Clean Metric Grid */}
        <div className="ad3-kpi-grid">
          {kpiItems.map(({ label, value, Icon, accent }) => (
            <div className="ad3-kpi" key={label} style={{ '--accent': accent }}>
              <div className="ad3-kpi-top">
                <span className="ad3-kpi-label">{label}</span>
                <span className="ad3-kpi-ico" style={{ color: accent }}>
                  <Icon />
                </span>
              </div>
              <div className="ad3-kpi-val">{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ---------- New Visual Charts Row ---------- */}
      <div className="ad3-charts-row">
        {/* Chart 1: Vertical Column Bar Chart (Websites by Category) */}
        <div className="ad3-card">
          <div className="ad3-card-head">
            <div>
              <h3 className="ad3-card-title">Websites by Category</h3>
              <p className="ad3-card-sub">
                {selectedCat
                  ? `Focused on ${selectedCat} — click again to reset`
                  : 'Click any bar to spotlight category'}
              </p>
            </div>
            <div className="ad3-head-actions">
              {selectedCat && (
                <button
                  type="button"
                  className="ad3-reset-pill"
                  onClick={() => setSelectedCat(null)}
                >
                  Reset ×
                </button>
              )}
              <span className="ad3-pill">{totalCatCount} sites</span>
            </div>
          </div>

          {categoryChartData.length === 0 ? (
            <div className="ad3-empty">No websites created yet</div>
          ) : (
            <div className="ad3-col-chart">
              <div className="ad3-col-gridlines">
                <span />
                <span />
                <span />
                <span />
              </div>
              <div className="ad3-col-bars">
                {categoryChartData.map((item, idx) => {
                  const color = COLUMN_COLORS[idx % COLUMN_COLORS.length]
                  const heightPct = Math.max(14, Math.round((item.value / maxCatVal) * 100))
                  const sharePct = totalCatCount ? Math.round((item.value / totalCatCount) * 100) : 0
                  const isActive = selectedCat === item.label
                  const isDimmed = selectedCat !== null && !isActive

                  return (
                    <div
                      className={`ad3-col-item ${isActive ? 'is-active' : ''} ${isDimmed ? 'is-dimmed' : ''}`}
                      key={item.label}
                      style={{ '--bar-color': color }}
                      onClick={() =>
                        setSelectedCat((prev) => (prev === item.label ? null : item.label))
                      }
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setSelectedCat((prev) => (prev === item.label ? null : item.label))
                        }
                      }}
                      title={`${item.label}: ${item.value} (${sharePct}%)`}
                    >
                      <span className="ad3-col-val">
                        {item.value}
                        {isActive && <span className="ad3-col-pct"> · {sharePct}%</span>}
                      </span>
                      <div className="ad3-col-track">
                        <div
                          className="ad3-col-fill"
                          style={{
                            height: `${heightPct}%`,
                            background: `linear-gradient(180deg, ${color} 0%, ${color}bb 100%)`,
                          }}
                        />
                      </div>
                      <span className="ad3-col-label">{item.label}</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Chart 2: Radial Progress Rings (Payments by Plan) */}
        <div className="ad3-card">
          <div className="ad3-card-head">
            <div>
              <h3 className="ad3-card-title">Payments by Plan</h3>
              <p className="ad3-card-sub">
                {selectedPlan
                  ? `Focused on ${selectedPlan} — click again to reset`
                  : 'Click any plan to spotlight'}
              </p>
            </div>
            <div className="ad3-head-actions">
              {selectedPlan && (
                <button
                  type="button"
                  className="ad3-reset-pill"
                  onClick={() => setSelectedPlan(null)}
                >
                  Reset ×
                </button>
              )}
              <span className="ad3-pill">{totalPlanCount} paid</span>
            </div>
          </div>

          {planChartData.length === 0 ? (
            <div className="ad3-empty">No successful payments yet</div>
          ) : (
            <div className="ad3-rings-grid">
              {planChartData.map((item, idx) => {
                const color = COLUMN_COLORS[idx % COLUMN_COLORS.length]
                const pct = totalPlanCount ? Math.round((item.value / totalPlanCount) * 100) : 0
                const r = 34
                const c = 2 * Math.PI * r
                const off = c - (pct / 100) * c
                const isActive = selectedPlan === item.label
                const isDimmed = selectedPlan !== null && !isActive

                return (
                  <div
                    className={`ad3-ring-card ${isActive ? 'is-active' : ''} ${isDimmed ? 'is-dimmed' : ''}`}
                    key={item.label}
                    style={{ '--ring-color': color }}
                    onClick={() =>
                      setSelectedPlan((prev) => (prev === item.label ? null : item.label))
                    }
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        setSelectedPlan((prev) => (prev === item.label ? null : item.label))
                      }
                    }}
                  >
                    <div className="ad3-ring-wrap">
                      <svg width="84" height="84" viewBox="0 0 84 84">
                        <circle cx="42" cy="42" r={r} fill="none" stroke="#f1f5f9" strokeWidth="7" />
                        <circle
                          cx="42"
                          cy="42"
                          r={r}
                          fill="none"
                          stroke={color}
                          strokeWidth="7"
                          strokeLinecap="round"
                          strokeDasharray={c}
                          strokeDashoffset={off}
                          transform="rotate(-90 42 42)"
                        />
                      </svg>
                      <span className="ad3-ring-pct">{pct}%</span>
                    </div>
                    <div className="ad3-ring-name">{item.label}</div>
                    <div className="ad3-ring-count">
                      {item.value} {item.value === 1 ? 'order' : 'orders'}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* ---------- Recent Activity ---------- */}
      <div className="ad3-bottom-row">
        {/* Recent Users */}
        <div className="ad3-card">
          <div className="ad3-card-head">
            <div>
              <h3 className="ad3-card-title">Recent Users</h3>
              <p className="ad3-card-sub">Newest platform signups</p>
            </div>
            <Link to="/admin/users" className="ad3-link">View all →</Link>
          </div>

          {recentUsers.length === 0 ? (
            <div className="ad3-empty">No users yet</div>
          ) : (
            <>
              <div className="ad3-table-wrap ad3-desktop-only">
                <table className="ad3-table">
                  <thead>
                    <tr>
                      <th>Username</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentUsers.map((u) => (
                      <tr key={u.id || u._id}>
                        <td>
                          <div className="ad3-user">
                            <span className="ad3-av">{(u.username || '?')[0].toUpperCase()}</span>
                            <span className="ad3-strong">{u.username}</span>
                          </div>
                        </td>
                        <td><span className="ad3-chip">{u.category?.name || u.category_name || '—'}</span></td>
                        <td>
                          <span className={`ad3-badge ${u.is_active ? 'is-ok' : 'is-err'}`}>
                            {u.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="ad3-muted">{formatDate(u.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="ad3-mcards ad3-mobile-only">
                {recentUsers.map((u) => (
                  <div className="ad3-mcard" key={u.id || u._id}>
                    <div className="ad3-mcard-top">
                      <div className="ad3-user">
                        <span className="ad3-av">{(u.username || '?')[0].toUpperCase()}</span>
                        <span className="ad3-strong">{u.username}</span>
                      </div>
                      <span className={`ad3-badge ${u.is_active ? 'is-ok' : 'is-err'}`}>
                        {u.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="ad3-mcard-bot">
                      <span className="ad3-chip">{u.category?.name || u.category_name || '—'}</span>
                      <span className="ad3-muted">{formatDate(u.created_at)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Recent Payments */}
        <div className="ad3-card">
          <div className="ad3-card-head">
            <div>
              <h3 className="ad3-card-title">Recent Payments</h3>
              <p className="ad3-card-sub">Latest completed purchases</p>
            </div>
            <Link to="/admin/payments" className="ad3-link">View all →</Link>
          </div>

          {recentPayments.length === 0 ? (
            <div className="ad3-empty">No payments yet</div>
          ) : (
            <>
              <div className="ad3-table-wrap ad3-desktop-only">
                <table className="ad3-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Plan</th>
                      <th>Amount</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentPayments.map((p) => (
                      <tr key={p._id || p.id}>
                        <td>
                          <div className="ad3-user">
                            <span className="ad3-av is-indigo">{(p.username || '?')[0].toUpperCase()}</span>
                            <span className="ad3-strong">{p.username}</span>
                          </div>
                        </td>
                        <td><span className="ad3-chip">{p.plan_name}</span></td>
                        <td className="ad3-amount">₹{Number(p.amount).toLocaleString('en-IN')}</td>
                        <td>
                          <span className={`ad3-badge ${
                            p.status === 'successful' ? 'is-ok'
                            : p.status === 'pending' ? 'is-warn'
                            : 'is-err'
                          }`}>
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="ad3-mcards ad3-mobile-only">
                {recentPayments.map((p) => (
                  <div className="ad3-mcard" key={p._id || p.id}>
                    <div className="ad3-mcard-top">
                      <div className="ad3-user">
                        <span className="ad3-av is-indigo">{(p.username || '?')[0].toUpperCase()}</span>
                        <span className="ad3-strong">{p.username}</span>
                      </div>
                      <span className="ad3-amount">₹{Number(p.amount).toLocaleString('en-IN')}</span>
                    </div>
                    <div className="ad3-mcard-bot">
                      <span className="ad3-chip">{p.plan_name}</span>
                      <span className={`ad3-badge ${
                        p.status === 'successful' ? 'is-ok'
                        : p.status === 'pending' ? 'is-warn'
                        : 'is-err'
                      }`}>
                        {p.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ============ STYLES ============ */}
      <style>{`
        .ad3-root {
          max-width: 1400px;
          margin: 0 auto;
          padding: 4px 0 28px;
          color: #0f172a;
        }

        /* Topbar */
        .ad3-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 14px;
          margin-bottom: 20px;
          padding-bottom: 16px;
          border-bottom: 1px solid #e2e8f0;
          flex-wrap: wrap;
        }
        .ad3-title-col {
          min-width: 0;
        }
        .ad3-title {
          font-size: 21px;
          font-weight: 600;
          letter-spacing: -0.02em;
          color: #0f172a;
          margin: 0 0 3px;
        }
        .ad3-sub {
          font-size: 13px;
          color: #64748b;
          margin: 0;
          font-weight: 400;
        }
        .ad3-topbar-right {
          display: flex;
          align-items: center;
          gap: 10px;
          flex-wrap: wrap;
        }

        /* Day & Date Chip */
        .ad3-cal-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 12px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          font-size: 12px;
          color: #475569;
          white-space: nowrap;
          font-variant-numeric: tabular-nums;
        }
        .ad3-cal-chip svg {
          color: #4f46e5;
          flex-shrink: 0;
        }
        .ad3-day-txt {
          font-weight: 600;
          color: #0f172a;
        }
        .ad3-date-txt {
          font-weight: 500;
          color: #64748b;
        }

        /* Admin Profile Pill */
        .ad3-profile-chip {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          padding: 5px 12px 5px 6px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 999px;
          text-decoration: none;
          transition: all 0.16s ease;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
        }
        .ad3-profile-chip:hover {
          border-color: #c7d2fe;
          background: #f8faff;
          box-shadow: 0 4px 12px -6px rgba(79, 70, 229, 0.25);
        }
        .ad3-profile-av {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
          color: #ffffff;
          font-size: 12px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .ad3-profile-meta {
          display: flex;
          flex-direction: column;
          line-height: 1.15;
          text-align: left;
        }
        .ad3-profile-name {
          font-size: 12.5px;
          font-weight: 600;
          color: #0f172a;
          text-transform: capitalize;
        }
        .ad3-profile-role {
          font-size: 10px;
          font-weight: 500;
          color: #64748b;
          text-transform: capitalize;
        }

        .ad3-refresh {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 8px 14px;
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          font-size: 12.5px;
          font-weight: 500;
          color: #334155;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.16s ease;
        }
        .ad3-refresh:hover:not(:disabled) {
          background: #f8fafc;
          border-color: #cbd5e1;
          color: #0f172a;
        }
        .ad3-refresh:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        /* Asymmetric Bento KPI */
        .ad3-bento {
          display: grid;
          grid-template-columns: 320px 1fr;
          gap: 16px;
          margin-bottom: 20px;
        }
        .ad3-rev-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 18px 20px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 16px;
          position: relative;
          overflow: hidden;
        }
        .ad3-rev-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0;
          height: 3px;
          background: linear-gradient(90deg, #4f46e5, #10b981);
        }
        .ad3-rev-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .ad3-rev-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          font-weight: 500;
          color: #475569;
        }
        .ad3-rev-chip svg { width: 15px; height: 15px; color: #4f46e5; }
        .ad3-trend-chip {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 11px;
          font-weight: 500;
          color: #059669;
          background: #ecfdf5;
          padding: 3px 8px;
          border-radius: 999px;
        }
        .ad3-trend-chip svg { width: 12px; height: 12px; }

        .ad3-rev-main {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .ad3-rev-num {
          font-size: 28px;
          font-weight: 600;
          letter-spacing: -0.03em;
          color: #0f172a;
          font-variant-numeric: tabular-nums;
          line-height: 1.15;
        }
        .ad3-rev-caption {
          font-size: 12px;
          color: #94a3b8;
          margin: 5px 0 0;
        }
        .ad3-mini-ring {
          position: relative;
          width: 64px;
          height: 64px;
          flex-shrink: 0;
        }
        .ad3-mini-ring-val {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 12px;
          font-weight: 600;
          color: #0f172a;
          font-variant-numeric: tabular-nums;
        }

        /* 6 KPI Grid */
        .ad3-kpi-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }
        .ad3-kpi {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 14px 16px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 10px;
          border-left: 3px solid var(--accent);
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .ad3-kpi:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px -6px rgba(15, 23, 42, 0.08);
        }
        .ad3-kpi-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .ad3-kpi-label {
          font-size: 12px;
          font-weight: 500;
          color: #64748b;
        }
        .ad3-kpi-ico svg { width: 16px; height: 16px; }
        .ad3-kpi-val {
          font-size: 21px;
          font-weight: 600;
          color: #0f172a;
          font-variant-numeric: tabular-nums;
          line-height: 1.2;
        }

        /* Cards & Charts */
        .ad3-charts-row,
        .ad3-bottom-row {
          display: grid;
          grid-template-columns: 1.25fr 1fr;
          gap: 18px;
          margin-bottom: 20px;
        }
        .ad3-bottom-row {
          grid-template-columns: 1fr 1fr;
          margin-bottom: 0;
        }
        .ad3-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 18px 20px;
          display: flex;
          flex-direction: column;
          min-width: 0;
        }
        .ad3-card-head {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 18px;
        }
        .ad3-head-actions {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }
        .ad3-reset-pill {
          font-size: 11px;
          font-weight: 500;
          color: #4f46e5;
          background: #eef2ff;
          border: 1px solid #c7d2fe;
          padding: 3px 9px;
          border-radius: 999px;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.15s ease;
        }
        .ad3-reset-pill:hover {
          background: #e0e7ff;
        }
        .ad3-card-title {
          font-size: 15px;
          font-weight: 600;
          color: #0f172a;
          margin: 0 0 2px;
          letter-spacing: -0.01em;
        }
        .ad3-card-sub {
          font-size: 12px;
          color: #94a3b8;
          margin: 0;
        }
        .ad3-pill {
          font-size: 11.5px;
          font-weight: 500;
          color: #475569;
          background: #f1f5f9;
          padding: 4px 10px;
          border-radius: 999px;
          white-space: nowrap;
        }
        .ad3-link {
          font-size: 12px;
          font-weight: 500;
          color: #4f46e5;
          text-decoration: none;
          padding: 5px 10px;
          border-radius: 8px;
          background: #f5f7ff;
          white-space: nowrap;
        }
        .ad3-link:hover { background: #eef2ff; }
        .ad3-empty {
          padding: 32px 16px;
          text-align: center;
          font-size: 13px;
          color: #94a3b8;
          background: #f8fafc;
          border-radius: 10px;
          border: 1px dashed #e2e8f0;
        }

        /* Chart 1: Vertical Column Bar Chart + Spotlight Blur Animation */
        .ad3-col-chart {
          position: relative;
          height: 230px;
          padding-top: 14px;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
        }
        .ad3-col-gridlines {
          position: absolute;
          inset: 14px 0 34px 0;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          pointer-events: none;
        }
        .ad3-col-gridlines span {
          border-top: 1px dashed #e2e8f0;
          width: 100%;
        }
        .ad3-col-bars {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: flex-end;
          justify-content: space-around;
          gap: 10px;
          height: 100%;
          overflow-x: auto;
          padding: 4px;
        }
        .ad3-col-item {
          flex: 1;
          min-width: 58px;
          max-width: 88px;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: flex-end;
          gap: 6px;
          cursor: pointer;
          user-select: none;
          outline: none;
          transition:
            filter 0.34s cubic-bezier(0.22, 1, 0.36, 1),
            opacity 0.34s cubic-bezier(0.22, 1, 0.36, 1),
            transform 0.34s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .ad3-col-item:hover:not(.is-dimmed) {
          transform: translateY(-3px);
        }
        .ad3-col-item.is-active {
          transform: translateY(-6px) scale(1.06);
          z-index: 2;
        }
        .ad3-col-item.is-active .ad3-col-fill {
          box-shadow: 0 10px 22px -4px color-mix(in srgb, var(--bar-color) 55%, transparent);
        }
        .ad3-col-item.is-active .ad3-col-label {
          color: #0f172a;
          font-weight: 600;
        }
        .ad3-col-item.is-dimmed {
          filter: blur(2.6px) saturate(0.6);
          opacity: 0.32;
          transform: scale(0.94);
        }
        .ad3-col-item.is-dimmed:hover {
          filter: blur(1px) saturate(0.85);
          opacity: 0.65;
        }
        .ad3-col-val {
          font-size: 12px;
          font-weight: 600;
          color: #0f172a;
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }
        .ad3-col-pct {
          font-size: 10.5px;
          font-weight: 500;
          color: var(--bar-color);
        }
        .ad3-col-track {
          width: 30px;
          height: 148px;
          display: flex;
          align-items: flex-end;
          justify-content: center;
        }
        .ad3-col-fill {
          width: 100%;
          border-radius: 8px 8px 3px 3px;
          transition:
            height 0.5s cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 0.34s ease;
        }
        .ad3-col-label {
          font-size: 11px;
          font-weight: 500;
          color: #64748b;
          text-align: center;
          width: 100%;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          transition: color 0.25s ease;
        }

        /* Chart 2: Radial Progress Rings + Spotlight Blur Animation */
        .ad3-rings-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(115px, 1fr));
          gap: 12px;
          margin: auto 0;
        }
        .ad3-ring-card {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 16px 10px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 6px;
          cursor: pointer;
          user-select: none;
          outline: none;
          transition:
            filter 0.34s cubic-bezier(0.22, 1, 0.36, 1),
            opacity 0.34s cubic-bezier(0.22, 1, 0.36, 1),
            transform 0.34s cubic-bezier(0.22, 1, 0.36, 1),
            border-color 0.25s ease,
            box-shadow 0.34s ease;
        }
        .ad3-ring-card:hover:not(.is-dimmed) {
          transform: translateY(-2px);
          border-color: #cbd5e1;
        }
        .ad3-ring-card.is-active {
          background: #ffffff;
          border-color: var(--ring-color);
          transform: translateY(-4px) scale(1.04);
          box-shadow: 0 12px 24px -8px color-mix(in srgb, var(--ring-color) 35%, transparent);
          z-index: 2;
        }
        .ad3-ring-card.is-dimmed {
          filter: blur(2.6px) saturate(0.6);
          opacity: 0.34;
          transform: scale(0.95);
        }
        .ad3-ring-card.is-dimmed:hover {
          filter: blur(1px) saturate(0.85);
          opacity: 0.68;
        }
        .ad3-ring-wrap {
          position: relative;
          width: 84px;
          height: 84px;
          margin-bottom: 4px;
        }
        .ad3-ring-pct {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 15px;
          font-weight: 600;
          color: #0f172a;
          font-variant-numeric: tabular-nums;
        }
        .ad3-ring-name {
          font-size: 13px;
          font-weight: 600;
          color: #1e293b;
        }
        .ad3-ring-count {
          font-size: 11.5px;
          color: #64748b;
        }

        /* Tables */
        .ad3-table-wrap { overflow-x: auto; }
        .ad3-table {
          width: 100%;
          border-collapse: separate;
          border-spacing: 0;
          font-size: 13px;
        }
        .ad3-table thead th {
          text-align: left;
          font-size: 10.5px;
          font-weight: 600;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: #64748b;
          background: #f8fafc;
          padding: 8px 10px;
          border-bottom: 1px solid #e2e8f0;
          white-space: nowrap;
        }
        .ad3-table thead th:first-child { border-radius: 8px 0 0 8px; }
        .ad3-table thead th:last-child { border-radius: 0 8px 8px 0; }
        .ad3-table tbody td {
          padding: 10px;
          border-bottom: 1px solid #f1f5f9;
          white-space: nowrap;
          vertical-align: middle;
        }
        .ad3-table tbody tr:last-child td { border-bottom: none; }
        .ad3-table tbody tr:hover td { background: #f8fafc; }

        .ad3-user { display: inline-flex; align-items: center; gap: 8px; }
        .ad3-av {
          width: 26px; height: 26px; border-radius: 8px;
          background: #f1f5f9; color: #334155;
          font-size: 11.5px; font-weight: 600;
          display: inline-flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .ad3-av.is-indigo { background: #eef2ff; color: #4f46e5; }
        .ad3-strong { color: #0f172a; font-weight: 500; }
        .ad3-amount { color: #0f172a; font-weight: 600; font-variant-numeric: tabular-nums; }
        .ad3-muted { color: #94a3b8; font-size: 12px; font-variant-numeric: tabular-nums; }
        .ad3-chip {
          font-size: 12px; font-weight: 500; color: #475569;
          background: #f1f5f9; padding: 2px 8px; border-radius: 6px;
        }
        .ad3-badge {
          display: inline-block; font-size: 11px; font-weight: 500;
          padding: 3px 9px; border-radius: 999px; text-transform: capitalize;
        }
        .ad3-badge.is-ok { background: #ecfdf5; color: #059669; }
        .ad3-badge.is-warn { background: #fffbeb; color: #d97706; }
        .ad3-badge.is-err { background: #fef2f2; color: #dc2626; }

        /* Mobile Cards */
        .ad3-mobile-only { display: none; }
        .ad3-mcards { flex-direction: column; gap: 10px; }
        .ad3-mcard {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 12px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .ad3-mcard-top, .ad3-mcard-bot {
          display: flex; align-items: center; justify-content: space-between; gap: 8px;
        }
        .ad3-mcard-bot { padding-top: 7px; border-top: 1px solid #e2e8f0; }

        /* Responsive */
        @media (max-width: 1150px) {
          .ad3-bento { grid-template-columns: 1fr; }
          .ad3-charts-row, .ad3-bottom-row { grid-template-columns: 1fr; }
        }
        @media (max-width: 768px) {
          /* Mobile topbar: hamburger mattum show aagum */
          .admin-mobile-brand,
          .admin-mobile-avatar {
            display: none !important;
          }
          .admin-mobile-topbar {
            justify-content: flex-start !important;
          }

          .ad3-topbar-right { width: 100%; justify-content: space-between; }
          .ad3-kpi-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
          .ad3-card { padding: 15px; border-radius: 12px; }
          .ad3-title { font-size: 19px; }
          .ad3-rev-num { font-size: 24px; }
        }
        @media (max-width: 640px) {
          .ad3-desktop-only { display: none !important; }
          .ad3-mobile-only { display: flex !important; }
        }
        @media (max-width: 480px) {
          .ad3-col-track { width: 24px; height: 130px; }
          .ad3-kpi { padding: 12px; }
          .ad3-kpi-val { font-size: 19px; }
        }
      `}</style>
    </div>
  )
}