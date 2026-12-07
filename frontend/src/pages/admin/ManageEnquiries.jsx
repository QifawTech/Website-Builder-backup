import { useState, useEffect, useMemo } from 'react'
import { enquiryApi } from '../../api/enquiryApi'
import { useNotify } from '../../context/NotificationContext'
import { formatDate } from '../../utils/formatDate'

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

/* ============ ICONS ============ */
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

const IconPhone = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
)

const IconMail = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <polyline points="22,6 12,13 2,6" />
  </svg>
)

const IconChat = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
  </svg>
)

const IconTrash = ({ size = 13 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6M14 11v6" />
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

export default function ManageEnquiries() {
  const notify = useNotify()
  const [enquiries, setEnquiries] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  /* ✅ Pagination state */
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(5)

  const load = async () => {
    setLoading(true)
    try {
      const res = await enquiryApi.list(filter === 'all' ? {} : { status: filter })
      setEnquiries(res.data?.data?.enquiries || [])
    } catch {
      notify.error('Failed to load enquiries')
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
  const totalItems = enquiries.length
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage))
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = Math.min(startIndex + itemsPerPage, totalItems)
  const paginated = useMemo(
    () => enquiries.slice(startIndex, endIndex),
    [enquiries, startIndex, endIndex]
  )

  const updateStatus = async (id, status) => {
    try {
      await enquiryApi.updateStatus(id, status)
      notify.success('Status updated')
      load()
    } catch {
      notify.error('Failed to update')
    }
  }

  const remove = async (id) => {
    if (!window.confirm('Delete this enquiry?')) return
    try {
      await enquiryApi.remove(id)
      notify.success('Deleted')
      load()
    } catch {
      notify.error('Delete failed')
    }
  }

  return (
    <div className="menq2-root" style={interStyle}>
      {/* ---------- Page Head ---------- */}
      <div className="menq2-head">
        <div>
          <div className="menq2-title-row">
            <h1 className="menq2-title" style={headingStyle}>Custom Plan Enquiries</h1>
            <span className="menq2-count-pill">
              {enquiries.length} {enquiries.length === 1 ? 'lead' : 'leads'}
            </span>
          </div>
          <p className="menq2-sub">Leads submitted from the Custom plan form</p>
        </div>

        {/* ---------- Segmented Filters ---------- */}
        <div className="menq2-tabs">
          {['all', 'new', 'contacted', 'closed'].map((f) => (
            <button
              type="button"
              key={f}
              className={`menq2-tab ${filter === f ? 'is-active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'new' && <span className="menq2-dot is-warn" />}
              {f === 'contacted' && <span className="menq2-dot is-info" />}
              {f === 'closed' && <span className="menq2-dot is-ok" />}
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* ---------- Content ---------- */}
      {loading ? (
        <div className="menq2-state-card">Loading enquiries...</div>
      ) : enquiries.length === 0 ? (
        <div className="menq2-state-card">
          <div className="menq2-empty-title">No enquiries yet</div>
          <div className="menq2-empty-sub">Custom plan requests will appear here</div>
        </div>
      ) : (
        <>
          <div className="menq2-list">
            {paginated.map((e) => {
              const tone = getTone(e.name || e.mobile)
              const cleanPhone = String(e.mobile || '').replace(/\D/g, '')
              const statusClass =
                e.status === 'new'
                  ? 'is-warn'
                  : e.status === 'contacted'
                    ? 'is-info'
                    : 'is-ok'

              return (
                <div key={e._id || e.id} className="menq2-card">
                  {/* Top Row */}
                  <div className="menq2-card-head">
                    <div className="menq2-lead-info">
                      <span
                        className="menq2-avatar"
                        style={{ background: tone.bg, color: tone.color }}
                      >
                        {(e.name || '?').charAt(0).toUpperCase()}
                      </span>
                      <div className="menq2-lead-meta">
                        <div className="menq2-lead-name">{e.name}</div>
                        <div className="menq2-contact-row">
                          <span className="menq2-contact-item">
                            <IconPhone size={12} />
                            {e.mobile}
                          </span>
                          {e.email && (
                            <span className="menq2-contact-item">
                              <IconMail size={12} />
                              {e.email}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="menq2-card-right">
                      <span className={`menq2-badge ${statusClass}`}>
                        <span className="menq2-bdot" />
                        {e.status}
                      </span>
                      <span className="menq2-date">{formatDate(e.created_at)}</span>
                    </div>
                  </div>

                  {/* Business & Budget Chips */}
                  {(e.business_type || e.budget) && (
                    <div className="menq2-meta-chips">
                      {e.business_type && (
                        <span className="menq2-chip">
                          <span className="menq2-chip-k">Business:</span> {e.business_type}
                        </span>
                      )}
                      {e.budget && (
                        <span className="menq2-chip">
                          <span className="menq2-chip-k">Budget:</span> {e.budget}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Message */}
                  <p className="menq2-msg">{e.message}</p>

                  {/* Actions */}
                  <div className="menq2-actions">
                    <div className="menq2-actions-left">
                      <a href={`tel:${e.mobile}`} className="menq2-act-btn">
                        <IconPhone size={13} />
                        <span>Call</span>
                      </a>
                      <a
                        href={`https://wa.me/91${cleanPhone}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="menq2-act-btn is-wa"
                      >
                        <IconChat size={13} />
                        <span>WhatsApp</span>
                      </a>
                      {e.status !== 'contacted' && (
                        <button
                          type="button"
                          className="menq2-act-btn"
                          onClick={() => updateStatus(e._id || e.id, 'contacted')}
                        >
                          Mark Contacted
                        </button>
                      )}
                      {e.status !== 'closed' && (
                        <button
                          type="button"
                          className="menq2-act-btn"
                          onClick={() => updateStatus(e._id || e.id, 'closed')}
                        >
                          Mark Closed
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      className="menq2-act-btn is-del"
                      onClick={() => remove(e._id || e.id)}
                    >
                      <IconTrash size={13} />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* ============================================================
              ✅ PAGINATION
              ============================================================ */}
          {totalItems > 0 && (
            <div className="menq2-pagination">
              <div className="menq2-pag-left">
                <span className="menq2-pag-info">
                  Showing <strong>{startIndex + 1}</strong>–<strong>{endIndex}</strong> of{' '}
                  <strong>{totalItems}</strong> enquir{totalItems !== 1 ? 'ies' : 'y'}
                </span>

                <div className="menq2-pag-size">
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

              <div className="menq2-pag-right">
                <button
                  type="button"
                  className="menq2-pag-btn"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  aria-label="Previous page"
                >
                  <IconChevronLeft size={14} />
                </button>

                <div className="menq2-pag-nums">
                  {getPageNumbers(currentPage, totalPages).map((p, idx) =>
                    p === '...' ? (
                      <span key={`dots-${idx}`} className="menq2-pag-dots">…</span>
                    ) : (
                      <button
                        type="button"
                        key={p}
                        className={`menq2-pag-num ${currentPage === p ? 'is-active' : ''}`}
                        onClick={() => setCurrentPage(p)}
                      >
                        {p}
                      </button>
                    )
                  )}
                </div>

                <button
                  type="button"
                  className="menq2-pag-btn"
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

      {/* ---------- Modern Scoped Styles ---------- */}
      <style>{`
        .menq2-root {
          max-width: 1400px;
          margin: 0 auto;
          padding: 4px 0 28px;
          color: #0f172a;
        }

        /* Head */
        .menq2-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 18px;
          flex-wrap: wrap;
        }
        .menq2-title-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 3px;
        }
        .menq2-title {
          font-size: 21px;
          color: #0f172a;
          margin: 0;
          line-height: 1.25;
        }
        .menq2-count-pill {
          font-size: 11.5px;
          font-weight: 500;
          color: #4f46e5;
          background: #eef2ff;
          padding: 2px 9px;
          border-radius: 999px;
          font-variant-numeric: tabular-nums;
        }
        .menq2-sub {
          font-size: 13px;
          color: #64748b;
          margin: 0;
          font-weight: 400;
        }

        /* Segmented Tabs */
        .menq2-tabs {
          display: inline-flex;
          align-items: center;
          background: #f1f5f9;
          padding: 3px;
          border-radius: 10px;
          border: 1px solid #e2e8f0;
          gap: 2px;
        }
        .menq2-tab {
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
          text-transform: capitalize;
          white-space: nowrap;
          transition: all 0.16s ease;
        }
        .menq2-tab:hover { color: #0f172a; }
        .menq2-tab.is-active {
          background: #ffffff;
          color: #0f172a;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
        }
        .menq2-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .menq2-dot.is-warn { background: #f59e0b; }
        .menq2-dot.is-info { background: #3b82f6; }
        .menq2-dot.is-ok { background: #10b981; }

        /* Empty / Loading State */
        .menq2-state-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 44px 20px;
          text-align: center;
          color: #64748b;
          font-size: 13.5px;
        }
        .menq2-empty-title { font-size: 14.5px; font-weight: 600; color: #0f172a; margin-bottom: 4px; }
        .menq2-empty-sub { font-size: 12.5px; color: #64748b; }

        /* List & Cards */
        .menq2-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .menq2-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 18px 20px;
          display: flex;
          flex-direction: column;
          gap: 12px;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.03);
          transition: border-color 0.16s ease, box-shadow 0.16s ease;
        }
        .menq2-card:hover {
          border-color: #cbd5e1;
          box-shadow: 0 6px 18px -8px rgba(15, 23, 42, 0.08);
        }

        .menq2-card-head {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }
        .menq2-lead-info {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }
        .menq2-avatar {
          width: 38px;
          height: 38px;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .menq2-lead-meta {
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
        }
        .menq2-lead-name {
          font-size: 15px;
          font-weight: 600;
          color: #0f172a;
          line-height: 1.2;
        }
        .menq2-contact-row {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }
        .menq2-contact-item {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 12.5px;
          color: #64748b;
          font-variant-numeric: tabular-nums;
        }

        .menq2-card-right {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
        }
        .menq2-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 11px;
          font-weight: 600;
          padding: 3px 9px;
          border-radius: 999px;
          text-transform: capitalize;
        }
        .menq2-bdot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
        }
        .menq2-badge.is-warn { background: #fffbeb; color: #d97706; }
        .menq2-badge.is-info { background: #eff6ff; color: #2563eb; }
        .menq2-badge.is-ok { background: #ecfdf5; color: #059669; }

        .menq2-date {
          font-size: 12px;
          color: #94a3b8;
          font-variant-numeric: tabular-nums;
        }

        /* Meta Chips */
        .menq2-meta-chips {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .menq2-chip {
          font-size: 12px;
          font-weight: 500;
          color: #334155;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          padding: 4px 10px;
          border-radius: 7px;
        }
        .menq2-chip-k {
          color: #64748b;
          font-weight: 400;
        }

        /* Message */
        .menq2-msg {
          font-size: 13.5px;
          color: #334155;
          line-height: 1.6;
          margin: 0;
          padding: 12px 14px;
          background: #f8fafc;
          border-radius: 10px;
          border: 1px solid #f1f5f9;
        }

        /* Actions */
        .menq2-actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          padding-top: 10px;
          border-top: 1px solid #f1f5f9;
          flex-wrap: wrap;
        }
        .menq2-actions-left {
          display: flex;
          align-items: center;
          gap: 7px;
          flex-wrap: wrap;
        }
        .menq2-act-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          height: 32px;
          padding: 0 11px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          color: #334155;
          font-size: 12px;
          font-weight: 500;
          font-family: inherit;
          text-decoration: none;
          cursor: pointer;
          transition: all 0.14s ease;
          white-space: nowrap;
        }
        .menq2-act-btn:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
          color: #0f172a;
        }
        .menq2-act-btn.is-wa {
          background: #ecfdf5;
          border-color: #a7f3d0;
          color: #059669;
        }
        .menq2-act-btn.is-wa:hover {
          background: #d1fae5;
        }
        .menq2-act-btn.is-del {
          background: #fef2f2;
          border-color: #fecaca;
          color: #dc2626;
        }
        .menq2-act-btn.is-del:hover {
          background: #fee2e2;
        }

        /* Pagination */
        .menq2-pagination {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 16px;
          margin-top: 14px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          background: #ffffff;
          flex-wrap: wrap;
        }
        .menq2-pag-left {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
        }
        .menq2-pag-info {
          font-size: 12.5px;
          color: #64748b;
          font-variant-numeric: tabular-nums;
        }
        .menq2-pag-info strong { color: #0f172a; font-weight: 600; }
        .menq2-pag-size {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: #64748b;
        }
        .menq2-pag-size select {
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
        .menq2-pag-right {
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .menq2-pag-nums {
          display: inline-flex;
          align-items: center;
          gap: 4px;
        }
        .menq2-pag-btn, .menq2-pag-num {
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
        .menq2-pag-btn:hover:not(:disabled),
        .menq2-pag-num:hover:not(.is-active) {
          background: #f1f5f9;
          color: #0f172a;
        }
        .menq2-pag-num.is-active {
          background: #4f46e5;
          border-color: #4f46e5;
          color: #ffffff;
        }
        .menq2-pag-btn:disabled { opacity: 0.45; cursor: not-allowed; }
        .menq2-pag-dots { padding: 0 4px; color: #94a3b8; font-size: 12px; }

        /* Responsive */
        @media (max-width: 768px) {
          .menq2-title { font-size: 19px; }
          .menq2-tabs {
            width: 100%;
            overflow-x: auto;
            justify-content: space-between;
          }
          .menq2-tab { flex: 1; justify-content: center; padding: 6px 8px; }
          .menq2-card { padding: 14px; }
          .menq2-actions { flex-direction: column; align-items: stretch; }
          .menq2-actions-left { width: 100%; }
          .menq2-actions-left .menq2-act-btn { flex: 1; min-width: calc(50% - 4px); }
          .menq2-act-btn.is-del { width: 100%; }
          .menq2-pagination { flex-direction: column; align-items: stretch; }
          .menq2-pag-left, .menq2-pag-right { justify-content: space-between; }
        }
      `}</style>
    </div>
  )
}