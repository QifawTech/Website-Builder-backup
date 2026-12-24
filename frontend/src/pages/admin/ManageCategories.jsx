import { useEffect, useState } from 'react'
import { categoryApi } from '../../api/categoryApi'
import { useNotify } from '../../context/NotificationContext'
import Loader from '../../components/common/Loader'
import Modal from '../../components/common/Modal'
import { IconPlus, IconEdit, IconCheck, IconX } from '../../components/admin/Icons'

// 👇 Inter font (scoped)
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

const BADGE_PALETTE = [
  { bg: '#eef2ff', color: '#4f46e5' },
  { bg: '#f5f3ff', color: '#7c3aed' },
  { bg: '#ecfeff', color: '#0891b2' },
  { bg: '#ecfdf5', color: '#059669' },
  { bg: '#fffbeb', color: '#d97706' },
  { bg: '#fdf2f8', color: '#db2777' },
  { bg: '#fff7ed', color: '#ea580c' },
]

const getBadgeTone = (name = '') => {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return BADGE_PALETTE[Math.abs(hash) % BADGE_PALETTE.length]
}

export default function ManageCategories() {
  const notify = useNotify()
  const [list, setList] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', description: '' })
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await categoryApi.list({ all: true })
      setList(res.data?.data?.categories || [])
    } catch {
      notify.error('Failed to load categories')
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const openNew = () => {
    setEditing(null)
    setForm({ name: '', description: '' })
    setModalOpen(true)
  }

  const openEdit = (c) => {
    setEditing(c)
    setForm({ name: c.name, description: c.description || '' })
    setModalOpen(true)
  }

  const save = async () => {
    if (!form.name.trim()) { notify.error('Name is required'); return }
    setSaving(true)
    try {
      if (editing) {
        await categoryApi.update(editing._id || editing.id, form)
        notify.success('Category updated')
      } else {
        await categoryApi.create(form)
        notify.success('Category created')
      }
      setModalOpen(false)
      load()
    } catch (e) {
      notify.error(e?.response?.data?.message || 'Save failed')
    } finally { setSaving(false) }
  }

  const toggle = async (c) => {
    try {
      await categoryApi.update(c._id || c.id, { is_active: !c.is_active })
      notify.success(c.is_active ? 'Deactivated' : 'Activated')
      load()
    } catch { notify.error('Action failed') }
  }

  if (loading) return <Loader />

  const activeCount = list.filter((c) => c.is_active).length

  return (
    <div style={interStyle} className="mc2-root">
      {/* ---------- Page Head ---------- */}
      <div className="mc2-head">
        <div>
          <div className="mc2-title-row">
            <h1 className="mc2-title" style={headingStyle}>Categories</h1>
            <span className="mc2-count-pill">
              {activeCount}/{list.length} active
            </span>
          </div>
          <p className="mc2-sub">
            Organize website templates and builder flows by industry
          </p>
        </div>

        <button
          type="button"
          className="mc2-btn-primary"
          onClick={openNew}
        >
          <IconPlus size={15} />
          <span>Add Category</span>
        </button>
      </div>

      {/* ---------- Unified Surface ---------- */}
      <div className="mc2-surface">
        {list.length === 0 ? (
          <div className="mc2-empty">
            <div className="mc2-empty-title">No categories yet</div>
            <div className="mc2-empty-sub">Click "Add Category" to create your first category</div>
          </div>
        ) : (
          <>
            {/* ---------- Desktop: table ---------- */}
            <div className="mc2-table-wrap mc2-desktop">
              <table className="mc2-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Slug</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th className="mc2-th-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((c) => {
                    const tone = getBadgeTone(c.name)
                    return (
                      <tr key={c._id || c.id}>
                        <td>
                          <div className="mc2-name-cell">
                            <span
                              className="mc2-initial"
                              style={{ background: tone.bg, color: tone.color }}
                            >
                              {(c.name || '?').charAt(0).toUpperCase()}
                            </span>
                            <span className="mc2-name">{c.name}</span>
                          </div>
                        </td>
                        <td>
                          <code className="mc2-slug">{c.slug || '—'}</code>
                        </td>
                        <td className="mc2-desc-cell">
                          {c.description || <span className="mc2-muted">—</span>}
                        </td>
                        <td>
                          <span className={`mc2-status ${c.is_active ? 'is-active' : 'is-inactive'}`}>
                            <span className="mc2-dot" />
                            {c.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="mc2-td-right">
                          <div className="mc2-actions">
                            <button
                              type="button"
                              className="mc2-act-btn"
                              onClick={() => openEdit(c)}
                            >
                              <IconEdit size={13} />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              className={`mc2-act-btn ${c.is_active ? 'is-off' : 'is-on'}`}
                              onClick={() => toggle(c)}
                            >
                              {c.is_active ? (
                                <><IconX size={13} /><span>Off</span></>
                              ) : (
                                <><IconCheck size={13} /><span>On</span></>
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* ---------- Mobile: cards ---------- */}
            <div className="mc2-mobile">
              {list.map((c) => {
                const tone = getBadgeTone(c.name)
                return (
                  <div key={c._id || c.id} className="mc2-card">
                    <div className="mc2-card-head">
                      <div className="mc2-name-cell">
                        <span
                          className="mc2-initial"
                          style={{ background: tone.bg, color: tone.color }}
                        >
                          {(c.name || '?').charAt(0).toUpperCase()}
                        </span>
                        <div className="mc2-card-title">{c.name}</div>
                      </div>
                      <span className={`mc2-status ${c.is_active ? 'is-active' : 'is-inactive'}`}>
                        <span className="mc2-dot" />
                        {c.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <div className="mc2-card-meta">
                      {c.slug && (
                        <div className="mc2-card-row">
                          <span className="mc2-label">Slug</span>
                          <code className="mc2-slug">{c.slug}</code>
                        </div>
                      )}
                      {c.description && (
                        <div className="mc2-card-desc">{c.description}</div>
                      )}
                    </div>

                    <div className="mc2-card-actions">
                      <button
                        type="button"
                        className="mc2-act-btn"
                        onClick={() => openEdit(c)}
                      >
                        <IconEdit size={13} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        className={`mc2-act-btn ${c.is_active ? 'is-off' : 'is-on'}`}
                        onClick={() => toggle(c)}
                      >
                        {c.is_active ? (
                          <><IconX size={13} /><span>Off</span></>
                        ) : (
                          <><IconCheck size={13} /><span>On</span></>
                        )}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>

      {/* ---------- Modal ---------- */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Add Category'}
        footer={
          <>
            <button
              className="btn btn-outline"
              onClick={() => setModalOpen(false)}
              style={{ ...interStyle, fontWeight: 500 }}
            >
              Cancel
            </button>
            <button
              className="btn btn-primary"
              onClick={save}
              disabled={saving}
              style={{ ...interStyle, fontWeight: 500 }}
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>
            Name <span className="req">*</span>
          </label>
          <input
            className="form-control"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Restaurant"
            style={interStyle}
          />
        </div>
        <div className="form-group">
          <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>
            Description
          </label>
          <textarea
            className="form-control"
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            style={interStyle}
          />
        </div>
      </Modal>

      {/* ---------- Modern Scoped Styles ---------- */}
      <style>{`
        .mc2-root {
          max-width: 1400px;
          margin: 0 auto;
          padding: 4px 0 28px;
          color: #0f172a;
        }

        /* Head */
        .mc2-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 18px;
          flex-wrap: wrap;
        }
        .mc2-title-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 3px;
        }
        .mc2-title {
          font-size: 21px;
          color: #0f172a;
          margin: 0;
          line-height: 1.25;
        }
        .mc2-count-pill {
          font-size: 11.5px;
          font-weight: 500;
          color: #4f46e5;
          background: #eef2ff;
          padding: 2px 9px;
          border-radius: 999px;
          font-variant-numeric: tabular-nums;
        }
        .mc2-sub {
          font-size: 13px;
          color: #64748b;
          margin: 0;
          font-weight: 400;
        }
        .mc2-btn-primary {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          background: #4f46e5;
          color: #ffffff;
          border: none;
          border-radius: 9px;
          font-size: 12.5px;
          font-weight: 500;
          font-family: inherit;
          cursor: pointer;
          box-shadow: 0 1px 2px rgba(79, 70, 229, 0.25);
          transition: background 0.16s ease, transform 0.14s ease;
        }
        .mc2-btn-primary:hover { background: #4338ca; }
        .mc2-btn-primary:active { transform: translateY(1px); }

        /* Surface */
        .mc2-surface {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.03);
        }

        /* Desktop Table */
        .mc2-table-wrap {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }
        .mc2-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }
        .mc2-table thead th {
          text-align: left;
          font-size: 10.5px;
          font-weight: 600;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          color: #64748b;
          background: #f8fafc;
          padding: 11px 16px;
          border-bottom: 1px solid #e2e8f0;
          white-space: nowrap;
        }
        .mc2-th-right, .mc2-td-right { text-align: right !important; }
        .mc2-table tbody td {
          padding: 12px 16px;
          border-bottom: 1px solid #f1f5f9;
          vertical-align: middle;
        }
        .mc2-table tbody tr:last-child td { border-bottom: none; }
        .mc2-table tbody tr { transition: background 0.14s ease; }
        .mc2-table tbody tr:hover td { background: #f8fafc; }

        /* Cells */
        .mc2-name-cell {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }
        .mc2-initial {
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
        .mc2-name {
          font-size: 13.5px;
          font-weight: 500;
          color: #0f172a;
          white-space: nowrap;
        }
        .mc2-slug {
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-size: 11.5px;
          color: #475569;
          background: #f1f5f9;
          padding: 3px 8px;
          border-radius: 6px;
          white-space: nowrap;
        }
        .mc2-desc-cell {
          color: #475569;
          font-size: 13px;
          max-width: 360px;
        }
        .mc2-muted { color: #cbd5e1; }

        /* Status */
        .mc2-status {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 11.5px;
          font-weight: 500;
          padding: 3px 9px;
          border-radius: 999px;
          white-space: nowrap;
        }
        .mc2-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
        }
        .mc2-status.is-active { background: #ecfdf5; color: #059669; }
        .mc2-status.is-inactive { background: #fef2f2; color: #dc2626; }

        /* Actions */
        .mc2-actions {
          display: inline-flex;
          align-items: center;
          justify-content: flex-end;
          gap: 6px;
        }
        .mc2-act-btn {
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
          font-family: inherit;
          cursor: pointer;
          transition: all 0.14s ease;
          white-space: nowrap;
        }
        .mc2-act-btn:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
          color: #0f172a;
        }
        .mc2-act-btn.is-off:hover {
          background: #fef2f2;
          border-color: #fecaca;
          color: #dc2626;
        }
        .mc2-act-btn.is-on {
          background: #ecfdf5;
          border-color: #a7f3d0;
          color: #059669;
        }
        .mc2-act-btn.is-on:hover {
          background: #d1fae5;
        }

        /* Empty */
        .mc2-empty {
          padding: 44px 20px;
          text-align: center;
        }
        .mc2-empty-title { font-size: 14.5px; font-weight: 600; color: #0f172a; margin-bottom: 4px; }
        .mc2-empty-sub { font-size: 12.5px; color: #64748b; }

        /* Mobile Cards */
        .mc2-mobile {
          display: none;
          flex-direction: column;
          gap: 10px;
          padding: 12px;
        }
        .mc2-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 13px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .mc2-card-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .mc2-card-title {
          font-size: 14px;
          font-weight: 600;
          color: #0f172a;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .mc2-card-meta {
          background: #f8fafc;
          border-radius: 9px;
          padding: 10px;
          display: flex;
          flex-direction: column;
          gap: 7px;
        }
        .mc2-card-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          font-size: 12.5px;
        }
        .mc2-label {
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: #94a3b8;
        }
        .mc2-card-desc {
          font-size: 12.5px;
          color: #475569;
          line-height: 1.45;
          padding-top: 6px;
          border-top: 1px solid #e2e8f0;
        }
        .mc2-card-actions {
          display: flex;
          gap: 8px;
          padding-top: 8px;
          border-top: 1px solid #f1f5f9;
        }
        .mc2-card-actions .mc2-act-btn {
          flex: 1;
          height: 34px;
        }

        @media (max-width: 768px) {
          .mc2-desktop { display: none !important; }
          .mc2-mobile { display: flex !important; }
          .mc2-head { align-items: flex-start; }
          .mc2-btn-primary { width: 100%; justify-content: center; height: 38px; }
          .mc2-title { font-size: 19px; }
        }
      `}</style>
    </div>
  )
}