import { useEffect, useState, useMemo } from 'react'
import { adminApi } from '../../api/adminApi'
import { formatDate } from '../../utils/formatDate'
import Loader from '../../components/common/Loader'
import { useNotify } from '../../context/NotificationContext'

/* ============ INTER FONT ============ */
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

const FILTERS = [
  { v: '',           l: 'All' },
  { v: 'successful', l: 'Successful' },
  { v: 'pending',    l: 'Pending' },
  { v: 'failed',     l: 'Failed' },
]

/* ============ ✅ PAGINATION ICONS ============ */
const IconChevronLeft = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="15 18 9 12 15 6" />
  </svg>
)

const IconChevronRight = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
)

const AVATAR_TONES = [
  { bg: '#eef2ff', color: '#4f46e5' },
  { bg: '#f5f3ff', color: '#7c3aed' },
  { bg: '#ecfeff', color: '#0891b2' },
  { bg: '#ecfdf5', color: '#059669' },
  { bg: '#fffbeb', color: '#d97706' },
  { bg: '#fdf2f8', color: '#db2777' },
]

const getTone = (str = '') => {
  let hash = 0
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash)
  return AVATAR_TONES[Math.abs(hash) % AVATAR_TONES.length]
}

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

export default function ManagePayments() {
  const notify = useNotify()
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')

  /* ✅ Pagination state */
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  const load = async () => {
    setLoading(true)
    try {
      const res = await adminApi.payments(filter ? { status: filter } : {})
      setList(res.data?.data?.payments || [])
    } catch {
      notify.error('Failed to load payments')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [filter])

  /* ✅ Reset to page 1 when filter or rows-per-page change */
  useEffect(() => {
    setCurrentPage(1)
  }, [filter, itemsPerPage])

  /* ✅ Pagination math */
  const totalItems = list.length
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage))
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems)
  const paginated = useMemo(
    () => list.slice(startIndex, endIndex),
    [list, startIndex, endIndex]
  )

  const total = list.reduce(
    (s, p) => s + (p.status === 'successful' ? Number(p.amount) : 0),
    0
  )

  if (loading) return <Loader />

  return (
    <div className="mpay2-root" style={interStyle}>
      {/* ---------- Page Head ---------- */}
      <div className="mpay2-head">
        <div>
          <div className="mpay2-title-row">
            <h1 className="mpay2-title" style={headingStyle}>Payments</h1>
            <span className="mpay2-rev-pill">
              ₹{total.toLocaleString('en-IN')} collected
            </span>
          </div>
          <p className="mpay2-sub">
            {list.length} payment{list.length !== 1 ? 's' : ''} · Total (successful): ₹{total.toLocaleString('en-IN')}
          </p>
        </div>

        {/* ---------- Segmented Filters ---------- */}
        <div className="mpay2-tabs">
          {FILTERS.map((f) => (
            <button
              type="button"
              key={f.v}
              className={`mpay2-tab ${filter === f.v ? 'is-active' : ''}`}
              onClick={() => setFilter(f.v)}
            >
              {f.v === 'successful' && <span className="mpay2-dot is-ok" />}
              {f.v === 'pending' && <span className="mpay2-dot is-warn" />}
              {f.v === 'failed' && <span className="mpay2-dot is-err" />}
              {f.l}
            </button>
          ))}
        </div>
      </div>

      {/* ---------- Unified Surface ---------- */}
      <div className="mpay2-surface">
        {list.length === 0 ? (
          <div className="mpay2-empty">
            <div className="mpay2-empty-title">No payments found</div>
            <div className="mpay2-empty-sub">Transactions matching this filter will appear here</div>
          </div>
        ) : (
          <>
            {/* ==================== DESKTOP TABLE ==================== */}
            <div className="mpay2-table-wrap mpay2-desktop">
              <table className="mpay2-table">
                <thead>
                  <tr>
                    <th>Payment ID</th>
                    <th>User</th>
                    <th>Website</th>
                    <th>Plan</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((p) => {
                    const tone = getTone(p.username || p.payment_id)
                    return (
                      <tr key={p._id || p.id}>
                        <td>
                          <code className="mpay2-id" title={p.payment_id}>
                            {p.payment_id}
                          </code>
                        </td>
                        <td>
                          <div className="mpay2-user-cell">
                            <span
                              className="mpay2-initial"
                              style={{ background: tone.bg, color: tone.color }}
                            >
                              {(p.username || '?').charAt(0).toUpperCase()}
                            </span>
                            <span className="mpay2-uname">{p.username || '—'}</span>
                          </div>
                        </td>
                        <td>
                          <span className="mpay2-site" title={p.website_name || ''}>
                            {p.website_name || <span className="mpay2-muted">—</span>}
                          </span>
                        </td>
                        <td>
                          {p.plan_name ? (
                            <span className="mpay2-plan-chip">{p.plan_name}</span>
                          ) : (
                            <span className="mpay2-muted">—</span>
                          )}
                        </td>
                        <td>
                          <span className="mpay2-amount">
                            ₹{Number(p.amount).toLocaleString('en-IN')}
                          </span>
                        </td>
                        <td>
                          <span className={`mpay2-badge ${
                            p.status === 'successful' ? 'is-ok'
                            : p.status === 'pending' ? 'is-warn' : 'is-err'
                          }`}>
                            <span className="mpay2-bdot" />
                            {p.status}
                          </span>
                        </td>
                        <td>
                          <span className="mpay2-date">
                            {formatDate(p.payment_date || p.created_at)}
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* ==================== MOBILE CARDS ==================== */}
            <div className="mpay2-mobile">
              {paginated.map((p) => {
                const tone = getTone(p.username || p.payment_id)
                return (
                  <div key={p._id || p.id} className="mpay2-card">
                    <div className="mpay2-card-head">
                      <code className="mpay2-id" title={p.payment_id}>
                        {p.payment_id}
                      </code>
                      <span className={`mpay2-badge ${
                        p.status === 'successful' ? 'is-ok'
                        : p.status === 'pending' ? 'is-warn' : 'is-err'
                      }`}>
                        <span className="mpay2-bdot" />
                        {p.status}
                      </span>
                    </div>

                    <div className="mpay2-card-top">
                      <div className="mpay2-user-cell">
                        <span
                          className="mpay2-initial"
                          style={{ background: tone.bg, color: tone.color }}
                        >
                          {(p.username || '?').charAt(0).toUpperCase()}
                        </span>
                        <span className="mpay2-uname">{p.username || '—'}</span>
                      </div>
                      <div className="mpay2-card-amount">
                        ₹{Number(p.amount).toLocaleString('en-IN')}
                      </div>
                    </div>

                    <div className="mpay2-card-grid">
                      <div className="mpay2-mcell">
                        <span className="mpay2-mlabel">Website</span>
                        <span className="mpay2-mval">{p.website_name || '—'}</span>
                      </div>
                      <div className="mpay2-mcell">
                        <span className="mpay2-mlabel">Plan</span>
                        {p.plan_name ? (
                          <span className="mpay2-plan-chip">{p.plan_name}</span>
                        ) : <span className="mpay2-muted">—</span>}
                      </div>
                      <div className="mpay2-mcell">
                        <span className="mpay2-mlabel">Date</span>
                        <span className="mpay2-date">
                          {formatDate(p.payment_date || p.created_at)}
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* ============================================================
                ✅ PAGINATION
                ============================================================ */}
            {totalItems > 0 && (
              <div className="mpay2-pagination">
                <div className="mpay2-pag-left">
                  <span className="mpay2-pag-info">
                    Showing <strong>{startIndex + 1}</strong>–<strong>{endIndex}</strong> of{' '}
                    <strong>{totalItems}</strong> payments
                  </span>

                  <div className="mpay2-pag-size">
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

                <div className="mpay2-pag-right">
                  <button
                    type="button"
                    className="mpay2-pag-btn"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    aria-label="Previous page"
                  >
                    <IconChevronLeft size={14} />
                  </button>

                  <div className="mpay2-pag-nums">
                    {getPageNumbers(currentPage, totalPages).map((p, idx) =>
                      p === '...' ? (
                        <span key={`dots-${idx}`} className="mpay2-pag-dots">…</span>
                      ) : (
                        <button
                          type="button"
                          key={p}
                          className={`mpay2-pag-num ${currentPage === p ? 'is-active' : ''}`}
                          onClick={() => setCurrentPage(p)}
                        >
                          {p}
                        </button>
                      )
                    )}
                  </div>

                  <button
                    type="button"
                    className="mpay2-pag-btn"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    aria-label="Next page"
                  >
                    <IconChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ---------- Modern Scoped Styles ---------- */}
      <style>{`
        .mpay2-root {
          max-width: 1400px;
          margin: 0 auto;
          padding: 4px 0 28px;
          color: #0f172a;
        }

        /* Head */
        .mpay2-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 18px;
          flex-wrap: wrap;
        }
        .mpay2-title-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 3px;
        }
        .mpay2-title {
          font-size: 21px;
          color: #0f172a;
          margin: 0;
          line-height: 1.25;
        }
        .mpay2-rev-pill {
          font-size: 11.5px;
          font-weight: 500;
          color: #059669;
          background: #ecfdf5;
          padding: 2px 9px;
          border-radius: 999px;
          font-variant-numeric: tabular-nums;
        }
        .mpay2-sub {
          font-size: 13px;
          color: #64748b;
          margin: 0;
          font-weight: 400;
        }

        /* Segmented Filter Tabs */
        .mpay2-tabs {
          display: inline-flex;
          align-items: center;
          background: #f1f5f9;
          padding: 3px;
          border-radius: 10px;
          border: 1px solid #e2e8f0;
          gap: 2px;
        }
        .mpay2-tab {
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
          white-space: nowrap;
          transition: all 0.16s ease;
        }
        .mpay2-tab:hover { color: #0f172a; }
        .mpay2-tab.is-active {
          background: #ffffff;
          color: #0f172a;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
        }
        .mpay2-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .mpay2-dot.is-ok { background: #10b981; }
        .mpay2-dot.is-warn { background: #f59e0b; }
        .mpay2-dot.is-err { background: #ef4444; }

        /* Surface */
        .mpay2-surface {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.03);
        }

        /* Desktop Table */
        .mpay2-table-wrap {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }
        .mpay2-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12.5px;
        }
        .mpay2-table thead th {
          text-align: left;
          font-size: 10.5px;
          font-weight: 600;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          color: #64748b;
          background: #f8fafc;
          padding: 11px 14px;
          border-bottom: 1px solid #e2e8f0;
          white-space: nowrap;
        }
        .mpay2-table tbody td {
          padding: 12px 14px;
          border-bottom: 1px solid #f1f5f9;
          vertical-align: middle;
          white-space: nowrap;
        }
        .mpay2-table tbody tr:last-child td { border-bottom: none; }
        .mpay2-table tbody tr { transition: background 0.14s ease; }
        .mpay2-table tbody tr:hover td { background: #f8fafc; }

        /* Cells */
        .mpay2-id {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-size: 11.5px;
          color: #334155;
          background: #f1f5f9;
          padding: 3px 8px;
          border-radius: 6px;
          display: inline-block;
          max-width: 170px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          vertical-align: middle;
        }
        .mpay2-user-cell {
          display: inline-flex;
          align-items: center;
          gap: 9px;
        }
        .mpay2-initial {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .mpay2-uname {
          font-size: 13px;
          font-weight: 500;
          color: #0f172a;
        }
        .mpay2-site {
          display: inline-block;
          max-width: 210px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          color: #475569;
          vertical-align: middle;
        }
        .mpay2-plan-chip {
          display: inline-block;
          font-size: 11.5px;
          font-weight: 500;
          color: #334155;
          background: #f1f5f9;
          padding: 3px 8px;
          border-radius: 6px;
        }
        .mpay2-amount {
          font-size: 13px;
          font-weight: 600;
          color: #0f172a;
          font-variant-numeric: tabular-nums;
        }
        .mpay2-date {
          font-size: 12px;
          color: #64748b;
          font-variant-numeric: tabular-nums;
        }
        .mpay2-muted { color: #cbd5e1; }

        /* Badges */
        .mpay2-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 11.5px;
          font-weight: 500;
          padding: 3px 9px;
          border-radius: 999px;
          text-transform: capitalize;
        }
        .mpay2-bdot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
        }
        .mpay2-badge.is-ok { background: #ecfdf5; color: #059669; }
        .mpay2-badge.is-warn { background: #fffbeb; color: #d97706; }
        .mpay2-badge.is-err { background: #fef2f2; color: #dc2626; }

        /* Empty */
        .mpay2-empty {
          padding: 44px 20px;
          text-align: center;
        }
        .mpay2-empty-title { font-size: 14.5px; font-weight: 600; color: #0f172a; margin-bottom: 4px; }
        .mpay2-empty-sub { font-size: 12.5px; color: #64748b; }

        /* Pagination */
        .mpay2-pagination {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 16px;
          border-top: 1px solid #f1f5f9;
          background: #fafbfc;
          flex-wrap: wrap;
        }
        .mpay2-pag-left {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
        }
        .mpay2-pag-info {
          font-size: 12.5px;
          color: #64748b;
          font-variant-numeric: tabular-nums;
        }
        .mpay2-pag-info strong { color: #0f172a; font-weight: 600; }
        .mpay2-pag-size {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: #64748b;
        }
        .mpay2-pag-size select {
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
        .mpay2-pag-right {
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .mpay2-pag-nums {
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        .mpay2-pag-btn, .mpay2-pag-num {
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
        .mpay2-pag-btn:hover:not(:disabled),
        .mpay2-pag-num:hover:not(.is-active) {
          background: #f1f5f9;
          color: #0f172a;
        }
        .mpay2-pag-num.is-active {
          background: #4f46e5;
          border-color: #4f46e5;
          color: #ffffff;
        }
        .mpay2-pag-btn:disabled { opacity: 0.45; cursor: not-allowed; }
        .mpay2-pag-dots { padding: 0 4px; color: #94a3b8; font-size: 12px; }

        /* Mobile Cards */
        .mpay2-mobile {
          display: none;
          flex-direction: column;
          gap: 10px;
          padding: 12px;
        }
        .mpay2-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 13px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .mpay2-card-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .mpay2-card-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .mpay2-card-amount {
          font-size: 19px;
          font-weight: 600;
          color: #4f46e5;
          font-variant-numeric: tabular-nums;
          letter-spacing: -0.02em;
        }
        .mpay2-card-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          background: #f8fafc;
          border-radius: 9px;
          padding: 10px;
        }
        .mpay2-mcell {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 4px;
          min-width: 0;
        }
        .mpay2-mlabel {
          font-size: 10.5px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: #94a3b8;
        }
        .mpay2-mval {
          font-size: 12.5px;
          font-weight: 500;
          color: #0f172a;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          max-width: 100%;
        }

        @media (max-width: 768px) {
          .mpay2-desktop { display: none !important; }
          .mpay2-mobile { display: flex !important; }
          .mpay2-title { font-size: 19px; }
          .mpay2-tabs {
            width: 100%;
            overflow-x: auto;
            justify-content: space-between;
          }
          .mpay2-tab { flex: 1; justify-content: center; padding: 6px 8px; }
          .mpay2-pagination { flex-direction: column; align-items: stretch; }
          .mpay2-pag-left, .mpay2-pag-right { justify-content: space-between; }
        }
        @media (max-width: 480px) {
          .mpay2-card-grid { grid-template-columns: 1fr; gap: 8px; }
        }
      `}</style>
    </div>
  )
}