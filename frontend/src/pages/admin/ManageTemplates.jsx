import { useEffect, useState } from 'react'
import { templateApi } from '../../api/templateApi'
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

const getTone = (name = '') => {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return BADGE_PALETTE[Math.abs(hash) % BADGE_PALETTE.length]
}

export default function ManageTemplates() {
  const notify = useNotify()
  const [list, setList] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', category_id: '', preview_image: '', is_active: true })
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const [t, c] = await Promise.all([
        templateApi.list({ all: true }),
        categoryApi.list({ all: true }),
      ])
      setList(t.data?.data?.templates || [])
      setCategories(c.data?.data?.categories || [])
    } catch { notify.error('Failed to load templates') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const openNew = () => {
    setEditing(null)
    setForm({ name: '', category_id: '', preview_image: '', is_active: true })
    setModalOpen(true)
  }

  const openEdit = (t) => {
    setEditing(t)
    setForm({
      name: t.name,
      category_id: t.category?.id || t.category_id || '',
      preview_image: t.preview_image || '',
      is_active: t.is_active,
    })
    setModalOpen(true)
  }

  const save = async () => {
    if (!form.name.trim()) return notify.error('Name required')
    if (!form.category_id) return notify.error('Category required')
    setSaving(true)
    try {
      if (editing) {
        await templateApi.update(editing._id || editing.id, form)
        notify.success('Template updated')
      } else {
        await templateApi.create(form)
        notify.success('Template created')
      }
      setModalOpen(false); load()
    } catch (e) { notify.error(e?.response?.data?.message || 'Save failed') }
    finally { setSaving(false) }
  }

  const toggle = async (t) => {
    try {
      await templateApi.update(t._id || t.id, { is_active: !t.is_active })
      notify.success('Updated'); load()
    } catch { notify.error('Action failed') }
  }

  const remove = async (t) => {
    if (!window.confirm(`Delete template "${t.name}"?`)) return
    try {
      await templateApi.remove(t._id || t.id)
      notify.success('Deleted'); load()
    } catch { notify.error('Delete failed') }
  }

  if (loading) return <Loader />

  const activeCount = list.filter((t) => t.is_active).length

  return (
    <div style={interStyle} className="mt2-root">
      {/* ---------- Page Head ---------- */}
      <div className="mt2-head">
        <div>
          <div className="mt2-title-row">
            <h1 className="mt2-title" style={headingStyle}>Templates</h1>
            <span className="mt2-count-pill">
              {activeCount}/{list.length} active
            </span>
          </div>
          <p className="mt2-sub">
            {list.length} templates across {categories.length} categories
          </p>
        </div>

        <button
          type="button"
          className="mt2-btn-primary"
          onClick={openNew}
        >
          <IconPlus size={15} />
          <span>Add Template</span>
        </button>
      </div>

      {/* ---------- Unified Surface ---------- */}
      <div className="mt2-surface">
        {list.length === 0 ? (
          <div className="mt2-empty">
            <div className="mt2-empty-title">No templates yet</div>
            <div className="mt2-empty-sub">Click "Add Template" to create your first template</div>
          </div>
        ) : (
          <>
            {/* ---------- Desktop: table ---------- */}
            <div className="mt2-table-wrap mt2-desktop">
              <table className="mt2-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Category</th>
                    <th>Preview Path</th>
                    <th>Status</th>
                    <th className="mt2-th-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((t) => {
                    const catName = t.category?.name || '—'
                    const tone = getTone(catName)
                    return (
                      <tr key={t._id || t.id}>
                        <td>
                          <div className="mt2-name-cell">
                            <span
                              className="mt2-initial"
                              style={{ background: tone.bg, color: tone.color }}
                            >
                              {(t.name || '?').charAt(0).toUpperCase()}
                            </span>
                            <span className="mt2-name">{t.name}</span>
                          </div>
                        </td>
                        <td>
                          {catName !== '—' ? (
                            <span
                              className="mt2-cat-pill"
                              style={{ background: tone.bg, color: tone.color }}
                            >
                              {catName}
                            </span>
                          ) : (
                            <span className="mt2-muted">—</span>
                          )}
                        </td>
                        <td>
                          {t.preview_image ? (
                            <code className="mt2-path" title={t.preview_image}>
                              {t.preview_image}
                            </code>
                          ) : (
                            <span className="mt2-muted">—</span>
                          )}
                        </td>
                        <td>
                          <span className={`mt2-status ${t.is_active ? 'is-active' : 'is-inactive'}`}>
                            <span className="mt2-dot" />
                            {t.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="mt2-td-right">
                          <div className="mt2-actions">
                            <button
                              type="button"
                              className="mt2-act-btn"
                              onClick={() => openEdit(t)}
                            >
                              <IconEdit size={13} />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              className={`mt2-act-btn ${t.is_active ? 'is-off' : 'is-on'}`}
                              onClick={() => toggle(t)}
                            >
                              {t.is_active ? (
                                <><IconX size={13} /><span>Off</span></>
                              ) : (
                                <><IconCheck size={13} /><span>On</span></>
                              )}
                            </button>
                            <button
                              type="button"
                              className="mt2-act-btn is-del"
                              onClick={() => remove(t)}
                            >
                              Del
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
            <div className="mt2-mobile">
              {list.map((t) => {
                const catName = t.category?.name || '—'
                const tone = getTone(catName)
                return (
                  <div key={t._id || t.id} className="mt2-card">
                    <div className="mt2-card-head">
                      <div className="mt2-name-cell">
                        <span
                          className="mt2-initial"
                          style={{ background: tone.bg, color: tone.color }}
                        >
                          {(t.name || '?').charAt(0).toUpperCase()}
                        </span>
                        <div className="mt2-card-title">{t.name}</div>
                      </div>
                      <span className={`mt2-status ${t.is_active ? 'is-active' : 'is-inactive'}`}>
                        <span className="mt2-dot" />
                        {t.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <div className="mt2-card-meta">
                      <div className="mt2-card-row">
                        <span className="mt2-label">Category</span>
                        {catName !== '—' ? (
                          <span
                            className="mt2-cat-pill"
                            style={{ background: tone.bg, color: tone.color }}
                          >
                            {catName}
                          </span>
                        ) : (
                          <span className="mt2-muted">—</span>
                        )}
                      </div>

                      {t.preview_image && (
                        <div className="mt2-card-row">
                          <span className="mt2-label">Preview</span>
                          <code className="mt2-path mt2-path-mob" title={t.preview_image}>
                            {t.preview_image}
                          </code>
                        </div>
                      )}
                    </div>

                    <div className="mt2-card-actions">
                      <button
                        type="button"
                        className="mt2-act-btn"
                        onClick={() => openEdit(t)}
                      >
                        <IconEdit size={13} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        className={`mt2-act-btn ${t.is_active ? 'is-off' : 'is-on'}`}
                        onClick={() => toggle(t)}
                      >
                        {t.is_active ? (
                          <><IconX size={13} /><span>Off</span></>
                        ) : (
                          <><IconCheck size={13} /><span>On</span></>
                        )}
                      </button>
                      <button
                        type="button"
                        className="mt2-act-btn is-del"
                        onClick={() => remove(t)}
                      >
                        Del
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
        title={editing ? 'Edit Template' : 'Add Template'}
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
            Template Name <span className="req">*</span>
          </label>
          <input
            className="form-control"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            style={interStyle}
          />
        </div>
        <div className="form-group">
          <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>
            Category <span className="req">*</span>
          </label>
          <select
            className="form-control"
            value={form.category_id}
            onChange={(e) => setForm({ ...form, category_id: e.target.value })}
            style={interStyle}
          >
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c._id || c.id} value={c._id || c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>
            Preview Image URL
          </label>
          <input
            className="form-control"
            value={form.preview_image}
            placeholder="/uploads/template_previews/..."
            onChange={(e) => setForm({ ...form, preview_image: e.target.value })}
            style={interStyle}
          />
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, ...interStyle, fontWeight: 500, color: '#334155' }}>
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
          />
          Active
        </label>
      </Modal>

      {/* ---------- Modern Scoped Styles ---------- */}
      <style>{`
        .mt2-root {
          max-width: 1400px;
          margin: 0 auto;
          padding: 4px 0 28px;
          color: #0f172a;
        }

        /* Head */
        .mt2-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 18px;
          flex-wrap: wrap;
        }
        .mt2-title-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 3px;
        }
        .mt2-title {
          font-size: 21px;
          color: #0f172a;
          margin: 0;
          line-height: 1.25;
        }
        .mt2-count-pill {
          font-size: 11.5px;
          font-weight: 500;
          color: #4f46e5;
          background: #eef2ff;
          padding: 2px 9px;
          border-radius: 999px;
          font-variant-numeric: tabular-nums;
        }
        .mt2-sub {
          font-size: 13px;
          color: #64748b;
          margin: 0;
          font-weight: 400;
        }
        .mt2-btn-primary {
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
        .mt2-btn-primary:hover { background: #4338ca; }
        .mt2-btn-primary:active { transform: translateY(1px); }

        /* Surface */
        .mt2-surface {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.03);
        }

        /* Desktop Table */
        .mt2-table-wrap {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }
        .mt2-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }
        .mt2-table thead th {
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
        .mt2-th-right, .mt2-td-right { text-align: right !important; }
        .mt2-table tbody td {
          padding: 12px 16px;
          border-bottom: 1px solid #f1f5f9;
          vertical-align: middle;
          white-space: nowrap;
        }
        .mt2-table tbody tr:last-child td { border-bottom: none; }
        .mt2-table tbody tr { transition: background 0.14s ease; }
        .mt2-table tbody tr:hover td { background: #f8fafc; }

        /* Cells */
        .mt2-name-cell {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }
        .mt2-initial {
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
        .mt2-name {
          font-size: 13.5px;
          font-weight: 500;
          color: #0f172a;
        }
        .mt2-cat-pill {
          display: inline-block;
          font-size: 11.5px;
          font-weight: 500;
          padding: 3px 9px;
          border-radius: 999px;
        }
        .mt2-path {
          display: inline-block;
          max-width: 260px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
          font-size: 11.5px;
          color: #475569;
          background: #f1f5f9;
          padding: 3px 8px;
          border-radius: 6px;
          vertical-align: middle;
        }
        .mt2-muted { color: #cbd5e1; }

        /* Status */
        .mt2-status {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 11.5px;
          font-weight: 500;
          padding: 3px 9px;
          border-radius: 999px;
        }
        .mt2-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
        }
        .mt2-status.is-active { background: #ecfdf5; color: #059669; }
        .mt2-status.is-inactive { background: #fef2f2; color: #dc2626; }

        /* Actions */
        .mt2-actions {
          display: inline-flex;
          align-items: center;
          justify-content: flex-end;
          gap: 6px;
        }
        .mt2-act-btn {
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
        .mt2-act-btn:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
          color: #0f172a;
        }
        .mt2-act-btn.is-off:hover {
          background: #fffbeb;
          border-color: #fde68a;
          color: #b45309;
        }
        .mt2-act-btn.is-on {
          background: #ecfdf5;
          border-color: #a7f3d0;
          color: #059669;
        }
        .mt2-act-btn.is-on:hover { background: #d1fae5; }
        .mt2-act-btn.is-del {
          background: #fef2f2;
          border-color: #fecaca;
          color: #dc2626;
        }
        .mt2-act-btn.is-del:hover {
          background: #fee2e2;
          border-color: #fca5a5;
        }

        /* Empty */
        .mt2-empty {
          padding: 44px 20px;
          text-align: center;
        }
        .mt2-empty-title { font-size: 14.5px; font-weight: 600; color: #0f172a; margin-bottom: 4px; }
        .mt2-empty-sub { font-size: 12.5px; color: #64748b; }

        /* Mobile Cards */
        .mt2-mobile {
          display: none;
          flex-direction: column;
          gap: 10px;
          padding: 12px;
        }
        .mt2-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 13px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .mt2-card-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .mt2-card-title {
          font-size: 14px;
          font-weight: 600;
          color: #0f172a;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .mt2-card-meta {
          background: #f8fafc;
          border-radius: 9px;
          padding: 10px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .mt2-card-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          font-size: 12.5px;
        }
        .mt2-label {
          font-size: 11px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.04em;
          color: #94a3b8;
          flex-shrink: 0;
        }
        .mt2-path-mob { max-width: 65%; }
        .mt2-card-actions {
          display: flex;
          gap: 8px;
          padding-top: 8px;
          border-top: 1px solid #f1f5f9;
        }
        .mt2-card-actions .mt2-act-btn {
          flex: 1;
          height: 34px;
        }

        @media (max-width: 768px) {
          .mt2-desktop { display: none !important; }
          .mt2-mobile { display: flex !important; }
          .mt2-head { align-items: flex-start; }
          .mt2-btn-primary { width: 100%; justify-content: center; height: 38px; }
          .mt2-title { font-size: 19px; }
        }
      `}</style>
    </div>
  )
}