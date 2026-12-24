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

/* ============ ✅ ICONS ============ */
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

const IconExternal = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
)

const TONES = [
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
  return TONES[Math.abs(hash) % TONES.length]
}

/* ============================================================
   ✅ PAGINATION HELPER — page numbers with ellipsis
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

const getWebsiteHref = (w) => {
  if (w?.status === 'published' && w?.username) {
    return `http://${w.username}.nqube.in`
  }
  return `/site/${w?.id}`
}

export default function ManageWebsites() {
  const notify = useNotify()
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)

  /* ✅ Pagination state */
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  useEffect(() => {
    (async () => {
      try {
        const res = await adminApi.websites()
        setList(res.data?.data?.websites || [])
      } catch {
        notify.error('Failed to load websites')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  /* ✅ Pagination math */
  const totalItems = list.length
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage))
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems)
  const paginated = useMemo(
    () => list.slice(startIndex, endIndex),
    [list, startIndex, endIndex]
  )

  /* ✅ Reset to page 1 when rows-per-page change */
  useEffect(() => {
    setCurrentPage(1)
  }, [itemsPerPage])

  if (loading) return <Loader />

  const publishedCount = list.filter((w) => w.status === 'published').length

  return (
    <div style={interStyle} className="mw2-root">
      {/* ---------- Page Head ---------- */}
      <div className="mw2-head">
        <div>
          <div className="mw2-title-row">
            <h1 className="mw2-title" style={headingStyle}>Websites</h1>
            <span className="mw2-count-pill">
              {publishedCount}/{list.length} published
            </span>
          </div>
          <p className="mw2-sub">
            {list.length} website{list.length !== 1 ? 's' : ''} created across the platform
          </p>
        </div>
      </div>

      {/* ---------- Unified Surface ---------- */}
      <div className="mw2-surface">
        {list.length === 0 ? (
          <div className="mw2-empty">
            <div className="mw2-empty-title">No websites yet</div>
            <div className="mw2-empty-sub">Created user websites will appear here</div>
          </div>
        ) : (
          <>
            {/* ---------- Desktop: table ---------- */}
            <div className="mw2-table-wrap mw2-desktop">
              <table className="mw2-table">
                <thead>
                  <tr>
                    <th>Website</th>
                    <th>User</th>
                    <th>Template</th>
                    <th>Plan</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Created</th>
                    <th className="mw2-th-right">Preview</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((w) => {
                    const tone = getTone(w.name || w.username)
                    return (
                      <tr key={w.id}>
                        <td>
                          <div className="mw2-name-cell" title={w.name}>
                            <span
                              className="mw2-initial"
                              style={{ background: tone.bg, color: tone.color }}
                            >
                              {(w.name || '?').charAt(0).toUpperCase()}
                            </span>
                            <span className="mw2-name">{w.name}</span>
                          </div>
                        </td>
                        <td>
                          <span className="mw2-user">{w.username || '—'}</span>
                        </td>
                        <td>
                          <span className="mw2-tpl" title={w.template_name || ''}>
                            {w.template_name || '—'}
                          </span>
                        </td>
                        <td>
                          {w.plan_name ? (
                            <span className="mw2-plan-chip">{w.plan_name}</span>
                          ) : (
                            <span className="mw2-muted">—</span>
                          )}
                        </td>
                        <td>
                          <span className={`mw2-badge ${
                            w.payment_status === 'successful' ? 'is-ok'
                            : w.payment_status === 'pending' ? 'is-warn' : 'is-muted'
                          }`}>
                            <span className="mw2-dot" />
                            {w.payment_status || 'pending'}
                          </span>
                        </td>
                        <td>
                          <span className={`mw2-badge ${w.status === 'published' ? 'is-ok' : 'is-info'}`}>
                            <span className="mw2-dot" />
                            {w.status}
                          </span>
                        </td>
                        <td>
                          <span className="mw2-date">{formatDate(w.created_at)}</span>
                        </td>
                        <td className="mw2-td-right">
                          <a
                            className="mw2-open-btn"
                            href={getWebsiteHref(w)}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <span>Open</span>
                            <IconExternal size={12} />
                          </a>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* ---------- Mobile: cards ---------- */}
            <div className="mw2-mobile">
              {paginated.map((w) => {
                const tone = getTone(w.name || w.username)
                return (
                  <div key={w.id} className="mw2-card">
                    <div className="mw2-card-head">
                      <div className="mw2-name-cell">
                        <span
                          className="mw2-initial"
                          style={{ background: tone.bg, color: tone.color }}
                        >
                          {(w.name || '?').charAt(0).toUpperCase()}
                        </span>
                        <div className="mw2-card-title">{w.name}</div>
                      </div>
                      <span className={`mw2-badge ${w.status === 'published' ? 'is-ok' : 'is-info'}`}>
                        <span className="mw2-dot" />
                        {w.status}
                      </span>
                    </div>

                    <div className="mw2-card-grid">
                      <div className="mw2-mcell">
                        <span className="mw2-mlabel">User</span>
                        <span className="mw2-mval">{w.username || '—'}</span>
                      </div>
                      <div className="mw2-mcell">
                        <span className="mw2-mlabel">Plan</span>
                        {w.plan_name ? (
                          <span className="mw2-plan-chip">{w.plan_name}</span>
                        ) : <span className="mw2-muted">—</span>}
                      </div>
                      <div className="mw2-mcell">
                        <span className="mw2-mlabel">Template</span>
                        <span className="mw2-mval">{w.template_name || '—'}</span>
                      </div>
                      <div className="mw2-mcell">
                        <span className="mw2-mlabel">Payment</span>
                        <span className={`mw2-badge ${
                          w.payment_status === 'successful' ? 'is-ok'
                          : w.payment_status === 'pending' ? 'is-warn' : 'is-muted'
                        }`}>
                          <span className="mw2-dot" />
                          {w.payment_status || 'pending'}
                        </span>
                      </div>
                    </div>

                    <div className="mw2-card-foot">
                      <span className="mw2-date">{formatDate(w.created_at)}</span>
                      <a
                        className="mw2-open-btn is-primary"
                        href={getWebsiteHref(w)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <span>Open Website</span>
                        <IconExternal size={13} />
                      </a>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* ============================================================
                ✅ PAGINATION
                ============================================================ */}
            {totalItems > 0 && (
              <div className="mw2-pagination">
                <div className="mw2-pag-left">
                  <span className="mw2-pag-info">
                    Showing <strong>{startIndex + 1}</strong>–<strong>{endIndex}</strong> of{' '}
                    <strong>{totalItems}</strong> websites
                  </span>

                  <div className="mw2-pag-size">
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

                <div className="mw2-pag-right">
                  <button
                    type="button"
                    className="mw2-pag-btn"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    aria-label="Previous page"
                  >
                    <IconChevronLeft size={14} />
                  </button>

                  <div className="mw2-pag-nums">
                    {getPageNumbers(currentPage, totalPages).map((p, idx) =>
                      p === '...' ? (
                        <span key={`dots-${idx}`} className="mw2-pag-dots">…</span>
                      ) : (
                        <button
                          type="button"
                          key={p}
                          className={`mw2-pag-num ${currentPage === p ? 'is-active' : ''}`}
                          onClick={() => setCurrentPage(p)}
                        >
                          {p}
                        </button>
                      )
                    )}
                  </div>

                  <button
                    type="button"
                    className="mw2-pag-btn"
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
        .mw2-root {
          max-width: 1400px;
          margin: 0 auto;
          padding: 4px 0 28px;
          color: #0f172a;
        }

        /* Head */
        .mw2-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 18px;
          flex-wrap: wrap;
        }
        .mw2-title-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 3px;
        }
        .mw2-title {
          font-size: 21px;
          color: #0f172a;
          margin: 0;
          line-height: 1.25;
        }
        .mw2-count-pill {
          font-size: 11.5px;
          font-weight: 500;
          color: #059669;
          background: #ecfdf5;
          padding: 2px 9px;
          border-radius: 999px;
          font-variant-numeric: tabular-nums;
        }
        .mw2-sub {
          font-size: 13px;
          color: #64748b;
          margin: 0;
          font-weight: 400;
        }

        /* Surface */
        .mw2-surface {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.03);
        }

        /* Desktop Table */
        .mw2-table-wrap {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }
        .mw2-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12.5px;
        }
        .mw2-table thead th {
          text-align: left;
          font-size: 10.5px;
          font-weight: 600;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          color: #64748b;
          background: #f8fafc;
          padding: 11px 12px;
          border-bottom: 1px solid #e2e8f0;
          white-space: nowrap;
        }
        .mw2-th-right, .mw2-td-right { text-align: right !important; }
        .mw2-table tbody td {
          padding: 12px;
          border-bottom: 1px solid #f1f5f9;
          vertical-align: middle;
          white-space: nowrap;
        }
        .mw2-table tbody tr:last-child td { border-bottom: none; }
        .mw2-table tbody tr { transition: background 0.14s ease; }
        .mw2-table tbody tr:hover td { background: #f8fafc; }

        /* Cells */
        .mw2-name-cell {
          display: inline-flex;
          align-items: center;
          gap: 9px;
          max-width: 190px;
          min-width: 0;
        }
        .mw2-initial {
          width: 30px;
          height: 30px;
          border-radius: 8px;
          font-size: 12.5px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .mw2-name {
          font-size: 13px;
          font-weight: 500;
          color: #0f172a;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .mw2-user {
          color: #334155;
          font-weight: 500;
        }
        .mw2-tpl {
          display: inline-block;
          max-width: 170px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          color: #475569;
          vertical-align: middle;
        }
        .mw2-plan-chip {
          display: inline-block;
          font-size: 11.5px;
          font-weight: 500;
          color: #334155;
          background: #f1f5f9;
          padding: 3px 8px;
          border-radius: 6px;
        }
        .mw2-date {
          font-size: 12px;
          color: #64748b;
          font-variant-numeric: tabular-nums;
        }
        .mw2-muted { color: #cbd5e1; }

        /* Badges */
        .mw2-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 11.5px;
          font-weight: 500;
          padding: 3px 9px;
          border-radius: 999px;
          text-transform: capitalize;
        }
        .mw2-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
        }
        .mw2-badge.is-ok { background: #ecfdf5; color: #059669; }
        .mw2-badge.is-warn { background: #fffbeb; color: #d97706; }
        .mw2-badge.is-info { background: #eef2ff; color: #4f46e5; }
        .mw2-badge.is-muted { background: #f1f5f9; color: #64748b; }

        /* Open Button */
        .mw2-open-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          height: 30px;
          padding: 0 10px;
          border-radius: 7px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          color: #334155;
          font-size: 12px;
          font-weight: 500;
          text-decoration: none;
          transition: all 0.14s ease;
          white-space: nowrap;
        }
        .mw2-open-btn:hover {
          background: #eef2ff;
          border-color: #c7d2fe;
          color: #4f46e5;
        }
        .mw2-open-btn.is-primary {
          background: #4f46e5;
          border-color: #4f46e5;
          color: #ffffff;
          height: 34px;
          padding: 0 12px;
        }
        .mw2-open-btn.is-primary:hover { background: #4338ca; }

        /* Empty */
        .mw2-empty {
          padding: 44px 20px;
          text-align: center;
        }
        .mw2-empty-title { font-size: 14.5px; font-weight: 600; color: #0f172a; margin-bottom: 4px; }
        .mw2-empty-sub { font-size: 12.5px; color: #64748b; }

        /* Pagination */
        .mw2-pagination {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 16px;
          border-top: 1px solid #f1f5f9;
          background: #fafbfc;
          flex-wrap: wrap;
        }
        .mw2-pag-left {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
        }
        .mw2-pag-info {
          font-size: 12.5px;
          color: #64748b;
          font-variant-numeric: tabular-nums;
        }
        .mw2-pag-info strong { color: #0f172a; font-weight: 600; }
        .mw2-pag-size {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: #64748b;
        }
        .mw2-pag-size select {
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
        .mw2-pag-right {
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .mw2-pag-nums {
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        .mw2-pag-btn, .mw2-pag-num {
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
        .mw2-pag-btn:hover:not(:disabled),
        .mw2-pag-num:hover:not(.is-active) {
          background: #f1f5f9;
          color: #0f172a;
        }
        .mw2-pag-num.is-active {
          background: #4f46e5;
          border-color: #4f46e5;
          color: #ffffff;
        }
        .mw2-pag-btn:disabled { opacity: 0.45; cursor: not-allowed; }
        .mw2-pag-dots { padding: 0 4px; color: #94a3b8; font-size: 12px; }

        /* Mobile Cards */
        .mw2-mobile {
          display: none;
          flex-direction: column;
          gap: 10px;
          padding: 12px;
        }
        .mw2-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 13px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .mw2-card-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .mw2-card-title {
          font-size: 14px;
          font-weight: 600;
          color: #0f172a;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .mw2-card-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          background: #f8fafc;
          border-radius: 9px;
          padding: 10px;
        }
        .mw2-mcell {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 4px;
          min-width: 0;
        }
        .mw2-mlabel {
          font-size: 10.5px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: #94a3b8;
        }
        .mw2-mval {
          font-size: 12.5px;
          font-weight: 500;
          color: #0f172a;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          max-width: 100%;
        }
        .mw2-card-foot {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding-top: 8px;
          border-top: 1px solid #f1f5f9;
        }

        @media (max-width: 768px) {
          .mw2-desktop { display: none !important; }
          .mw2-mobile { display: flex !important; }
          .mw2-title { font-size: 19px; }
          .mw2-pagination { flex-direction: column; align-items: stretch; }
          .mw2-pag-left, .mw2-pag-right { justify-content: space-between; }
        }
        @media (max-width: 480px) {
          .mw2-card-grid { grid-template-columns: 1fr; gap: 8px; }
        }
      `}</style>
    </div>
  )
}