import { useEffect, useState } from 'react'
import { pricingApi } from '../../api/pricingApi'
import { useNotify } from '../../context/NotificationContext'
import Loader from '../../components/common/Loader'
import Modal from '../../components/common/Modal'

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

/* ============ SVG ICONS ============ */
const IconPlus = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
)

const IconEdit = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
)

const IconCheck = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

const IconX = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)

const IconTrash = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6M14 11v6" />
    <path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
  </svg>
)

const PLAN_TONES = [
  { bg: '#eef2ff', color: '#4f46e5' },
  { bg: '#f5f3ff', color: '#7c3aed' },
  { bg: '#ecfeff', color: '#0891b2' },
  { bg: '#ecfdf5', color: '#059669' },
  { bg: '#fffbeb', color: '#d97706' },
]

const getPlanTone = (name = '') => {
  const n = name.toLowerCase()
  if (n.includes('pro')) return { bg: '#eef2ff', color: '#4f46e5' }
  if (n.includes('custom')) return { bg: '#f5f3ff', color: '#7c3aed' }
  if (n.includes('basic')) return { bg: '#ecfeff', color: '#0891b2' }
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash)
  return PLAN_TONES[Math.abs(hash) % PLAN_TONES.length]
}

/* ✅ Feature normalize */
const normalizeFeature = (f) => {
  if (typeof f === 'string') return { text: f, type: 'positive' }
  return {
    text: f?.text || '',
    type: f?.type === 'negative' ? 'negative' : 'positive',
  }
}

export default function ManagePricing() {
  const notify = useNotify()
  const [plans, setPlans] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({
    name: '',
    price: '',
    description: '',
    terms: '',
    features: [{ text: '', type: 'positive' }],
    is_active: true,
  })
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await pricingApi.list({ all: true })
      setPlans(res.data?.data?.plans || [])
    } catch {
      notify.error('Failed to load pricing')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  /* ✅ openNew — terms add panniten */
  const openNew = () => {
    setEditing(null)
    setForm({
      name: '',
      price: '',
      description: '',
      terms: '',
      features: [{ text: '', type: 'positive' }],
      is_active: true,
    })
    setModalOpen(true)
  }

  /* ✅ openEdit — terms add panniten */
  const openEdit = (p) => {
    setEditing(p)
    setForm({
      name: p.name,
      price: p.price,
      description: p.description || '',
      terms: p.terms || '',
      features:
        p.features?.length
          ? p.features.map(normalizeFeature)
          : [{ text: '', type: 'positive' }],
      is_active: p.is_active,
    })
    setModalOpen(true)
  }

  /* ✅ Feature handlers */
  const updateFeatureText = (i, v) => {
    const next = [...form.features]
    next[i] = { ...next[i], text: v }
    setForm({ ...form, features: next })
  }

  const toggleFeatureType = (i) => {
    const next = [...form.features]
    next[i] = {
      ...next[i],
      type: next[i].type === 'positive' ? 'negative' : 'positive',
    }
    setForm({ ...form, features: next })
  }

  const addFeature = () =>
    setForm({
      ...form,
      features: [...form.features, { text: '', type: 'positive' }],
    })

  const removeFeature = (i) => {
    const next = form.features.filter((_, x) => x !== i)
    setForm({
      ...form,
      features: next.length ? next : [{ text: '', type: 'positive' }],
    })
  }

  /* ✅ Save — terms add panniten */
  const save = async () => {
    if (!form.name.trim()) return notify.error('Name is required')
    if (!form.price || isNaN(form.price)) return notify.error('Valid price is required')
    setSaving(true)
    try {
      const cleanFeatures = form.features
        .filter((f) => f.text && f.text.trim().length > 0)
        .map((f) => ({
          text: f.text.trim(),
          type: f.type === 'negative' ? 'negative' : 'positive',
        }))

      const payload = {
        name: form.name,
        price: Number(form.price),
        description: form.description,
        terms: form.terms,
        features: cleanFeatures,
        is_active: form.is_active,
      }
      if (editing) {
        await pricingApi.update(editing._id || editing.id, payload)
        notify.success('Plan updated')
      } else {
        await pricingApi.create(payload)
        notify.success('Plan created')
      }
      setModalOpen(false)
      load()
    } catch (e) {
      notify.error(e?.response?.data?.message || 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const toggle = async (p) => {
    try {
      await pricingApi.update(p._id || p.id, { is_active: !p.is_active })
      notify.success(p.is_active ? 'Deactivated' : 'Activated')
      load()
    } catch {
      notify.error('Action failed')
    }
  }

  const askDelete = (plan) => setDeleteTarget(plan)
  const cancelDelete = () => {
    if (deleting) return
    setDeleteTarget(null)
  }
  const confirmDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      const id = deleteTarget._id || deleteTarget.id
      await pricingApi.remove(id)
      notify.success(`"${deleteTarget.name}" deleted`)
      setDeleteTarget(null)
      load()
    } catch (e) {
      notify.error(e?.response?.data?.message || 'Delete failed')
    } finally {
      setDeleting(false)
    }
  }

  if (loading) return <Loader />

  const activeCount = plans.filter((p) => p.is_active).length

  return (
    <div style={interStyle} className="mp2-root">
      {/* ---------- Page Head ---------- */}
      <div className="mp2-head">
        <div>
          <div className="mp2-title-row">
            <h1 className="mp2-title" style={headingStyle}>Pricing Plans</h1>
            <span className="mp2-count-pill">
              {activeCount}/{plans.length} active
            </span>
          </div>
          <p className="mp2-sub">
            {plans.length} plans — changes reflect live on public site
          </p>
        </div>
        <button
          type="button"
          className="mp2-btn-primary"
          onClick={openNew}
        >
          <IconPlus size={15} />
          <span>Add Plan</span>
        </button>
      </div>

      {/* ---------- Unified Surface ---------- */}
      <div className="mp2-surface">
        {plans.length === 0 ? (
          <div className="mp2-empty">
            <div className="mp2-empty-title">No pricing plans yet</div>
            <div className="mp2-empty-sub">Click "Add Plan" to create your first pricing tier</div>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="mp2-table-wrap mp2-desktop">
              <table className="mp2-table">
                <thead>
                  <tr>
                    <th>Plan</th>
                    <th>Price</th>
                    <th>Description</th>
                    <th>Features</th>
                    <th>Status</th>
                    <th className="mp2-th-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {plans.map((p) => {
                    const tone = getPlanTone(p.name)
                    return (
                      <tr key={p._id || p.id}>
                        <td>
                          <div className="mp2-name-cell">
                            <span
                              className="mp2-initial"
                              style={{ background: tone.bg, color: tone.color }}
                            >
                              {(p.name || '?').charAt(0).toUpperCase()}
                            </span>
                            <span className="mp2-name">{p.name}</span>
                          </div>
                        </td>
                        <td>
                          <span className="mp2-price-pill">
                            ₹{Number(p.price).toLocaleString('en-IN')}
                          </span>
                        </td>
                        <td className="mp2-desc-cell">
                          {p.description || <span className="mp2-muted">—</span>}
                        </td>
                        <td>
                          <span className="mp2-feat-chip">
                            {p.features?.length || 0} features
                          </span>
                        </td>
                        <td>
                          <span className={`mp2-status ${p.is_active ? 'is-active' : 'is-inactive'}`}>
                            <span className="mp2-dot" />
                            {p.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="mp2-td-right">
                          <div className="mp2-actions">
                            <button
                              type="button"
                              className="mp2-icon-btn mp2-icon-edit"
                              onClick={() => openEdit(p)}
                              aria-label="Edit plan"
                            >
                              <IconEdit size={14} />
                              <span className="mp2-tip">Edit</span>
                            </button>
                            <button
                              type="button"
                              className={`mp2-icon-btn ${p.is_active ? 'mp2-icon-off' : 'mp2-icon-on'}`}
                              onClick={() => toggle(p)}
                              aria-label={p.is_active ? 'Deactivate' : 'Activate'}
                            >
                              {p.is_active ? <IconX size={14} /> : <IconCheck size={14} />}
                              <span className="mp2-tip">{p.is_active ? 'Deactivate' : 'Activate'}</span>
                            </button>
                            <button
                              type="button"
                              className="mp2-icon-btn mp2-icon-delete"
                              onClick={() => askDelete(p)}
                              aria-label="Delete plan"
                            >
                              <IconTrash size={14} />
                              <span className="mp2-tip">Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="mp2-mobile">
              {plans.map((p) => {
                const tone = getPlanTone(p.name)
                return (
                  <div key={p._id || p.id} className="mp2-card">
                    <div className="mp2-card-head">
                      <div className="mp2-name-cell">
                        <span
                          className="mp2-initial"
                          style={{ background: tone.bg, color: tone.color }}
                        >
                          {(p.name || '?').charAt(0).toUpperCase()}
                        </span>
                        <div className="mp2-card-title">{p.name}</div>
                      </div>
                      <span className={`mp2-status ${p.is_active ? 'is-active' : 'is-inactive'}`}>
                        <span className="mp2-dot" />
                        {p.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>

                    <div className="mp2-card-meta">
                      <div className="mp2-card-price-row">
                        <span className="mp2-card-price">
                          ₹{Number(p.price).toLocaleString('en-IN')}
                        </span>
                        <span className="mp2-feat-chip">
                          {p.features?.length || 0} feature{(p.features?.length || 0) !== 1 ? 's' : ''}
                        </span>
                      </div>
                      {p.description && <div className="mp2-card-desc">{p.description}</div>}
                    </div>

                    <div className="mp2-card-actions">
                      <button
                        type="button"
                        className="mp2-icon-btn mp2-icon-edit mp2-icon-flex"
                        onClick={() => openEdit(p)}
                        aria-label="Edit plan"
                      >
                        <IconEdit size={15} />
                      </button>
                      <button
                        type="button"
                        className={`mp2-icon-btn mp2-icon-flex ${p.is_active ? 'mp2-icon-off' : 'mp2-icon-on'}`}
                        onClick={() => toggle(p)}
                        aria-label={p.is_active ? 'Deactivate' : 'Activate'}
                      >
                        {p.is_active ? <IconX size={15} /> : <IconCheck size={15} />}
                      </button>
                      <button
                        type="button"
                        className="mp2-icon-btn mp2-icon-delete mp2-icon-flex"
                        onClick={() => askDelete(p)}
                        aria-label="Delete plan"
                      >
                        <IconTrash size={15} />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>

      {/* ADD / EDIT MODAL */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Plan' : 'Add Plan'}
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
        <div className="mp2-modal-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          <div className="form-group">
            <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>
              Plan Name <span className="req">*</span>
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
              Price (₹) <span className="req">*</span>
            </label>
            <input
              className="form-control"
              type="number"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              style={interStyle}
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>
            Description
          </label>
          <textarea
            className="form-control"
            rows={2}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            style={interStyle}
          />
        </div>

        {/* ✅ TERMS & CONDITIONS */}
        <div className="form-group">
          <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>
            Terms &amp; Conditions{' '}
            <span style={{ color: '#94a3b8', fontWeight: 400, fontSize: 12.5 }}>
              (optional)
            </span>
          </label>
          <textarea
            className="form-control"
            rows={5}
            placeholder={
              'Enter each point on a new line. Example:\n' +
              '• Refund policy applies within 7 days\n' +
              '• No hidden charges\n' +
              '• Free support for 1 year'
            }
            value={form.terms}
            onChange={(e) => setForm({ ...form, terms: e.target.value })}
            style={{ ...interStyle, lineHeight: 1.6, resize: 'vertical' }}
          />
          <p style={{ fontSize: 12, color: '#94a3b8', margin: '6px 0 0', lineHeight: 1.5 }}>
            Ithu frontend la "Terms &amp; Conditions" link-ah show aagum. Empty-a vிட்டா link kanudha aagadhu.
          </p>
        </div>

        {/* FEATURES */}
        <div className="form-group">
          <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>
            Features
          </label>
          <p className="mp2-feat-hint">
            Click the icon to switch between <strong>included</strong> (green ✓) and <strong>not included</strong> (red ✕).
          </p>

          {form.features.map((feature, i) => (
            <div key={i} className="mp2-feature-row">
              <button
                type="button"
                className={`mp2-feat-toggle ${feature.type === 'negative' ? 'is-negative' : 'is-positive'}`}
                onClick={() => toggleFeatureType(i)}
                title={
                  feature.type === 'positive'
                    ? 'Included — click to mark as NOT included'
                    : 'Not included — click to mark as included'
                }
              >
                {feature.type === 'positive' ? (
                  <IconCheck size={13} />
                ) : (
                  <IconX size={13} />
                )}
              </button>

              <input
                className="form-control mp2-feat-input"
                value={feature.text}
                placeholder={`Feature ${i + 1}`}
                onChange={(e) => updateFeatureText(i, e.target.value)}
                style={interStyle}
              />

              <button
                className="btn btn-outline btn-sm mp2-feat-remove"
                onClick={() => removeFeature(i)}
                type="button"
                style={{ ...interStyle, fontWeight: 500 }}
              >
                ✕
              </button>
            </div>
          ))}

          <button
            className="btn btn-ghost btn-sm"
            onClick={addFeature}
            type="button"
            style={{ ...interStyle, fontWeight: 500, marginTop: 4 }}
          >
            <IconPlus size={14} /> Add feature
          </button>
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13.5, ...interStyle, fontWeight: 500, color: '#334155' }}>
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
          />
          Active (visible to users)
        </label>
      </Modal>

      {/* DELETE MODAL */}
      {deleteTarget && (
        <div className="mp2-del-backdrop" onClick={cancelDelete}>
          <div className="mp2-del-modal" onClick={(e) => e.stopPropagation()}>
            <div className="mp2-del-icon">
              <IconTrash size={22} />
            </div>

            <h2 className="mp2-del-title">Delete Plan?</h2>

            <p className="mp2-del-desc">
              You're about to permanently delete{' '}
              <strong>"{deleteTarget.name}"</strong>. This action cannot be undone.
            </p>

            <div className="mp2-del-info">
              <div className="mp2-del-info-row">
                <span>Price</span>
                <strong>₹{Number(deleteTarget.price).toLocaleString('en-IN')}</strong>
              </div>
              <div className="mp2-del-info-row">
                <span>Features</span>
                <strong>{deleteTarget.features?.length || 0}</strong>
              </div>
              <div className="mp2-del-info-row">
                <span>Status</span>
                <strong style={{ color: deleteTarget.is_active ? '#059669' : '#dc2626' }}>
                  {deleteTarget.is_active ? 'Active' : 'Inactive'}
                </strong>
              </div>
            </div>

            {deleteTarget.is_active && (
              <div className="mp2-del-warn">
                ⚠️ This plan is currently active and visible on the public site.
              </div>
            )}

            <div className="mp2-del-actions">
              <button
                className="btn btn-outline"
                onClick={cancelDelete}
                disabled={deleting}
                style={{ ...interStyle, fontWeight: 500 }}
              >
                Cancel
              </button>
              <button
                className="btn btn-danger"
                onClick={confirmDelete}
                disabled={deleting}
                style={{ ...interStyle, fontWeight: 600 }}
              >
                {deleting ? 'Deleting...' : 'Delete Plan'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============ MODERN SCOPED STYLES ============ */}
      <style>{`
        .mp2-root {
          max-width: 1400px;
          margin: 0 auto;
          padding: 4px 0 28px;
          color: #0f172a;
        }

        /* Head */
        .mp2-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 18px;
          flex-wrap: wrap;
        }
        .mp2-title-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 3px;
        }
        .mp2-title {
          font-size: 21px;
          color: #0f172a;
          margin: 0;
          line-height: 1.25;
        }
        .mp2-count-pill {
          font-size: 11.5px;
          font-weight: 500;
          color: #4f46e5;
          background: #eef2ff;
          padding: 2px 9px;
          border-radius: 999px;
          font-variant-numeric: tabular-nums;
        }
        .mp2-sub {
          font-size: 13px;
          color: #64748b;
          margin: 0;
          font-weight: 400;
        }
        .mp2-btn-primary {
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
        .mp2-btn-primary:hover { background: #4338ca; }
        .mp2-btn-primary:active { transform: translateY(1px); }

        /* Surface */
        .mp2-surface {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(15, 23, 42, 0.03);
        }

        /* Desktop Table */
        .mp2-table-wrap {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
        }
        .mp2-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 13px;
        }
        .mp2-table thead th {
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
        .mp2-th-right, .mp2-td-right { text-align: right !important; }
        .mp2-table tbody td {
          padding: 13px 16px;
          border-bottom: 1px solid #f1f5f9;
          vertical-align: middle;
        }
        .mp2-table tbody tr:last-child td { border-bottom: none; }
        .mp2-table tbody tr { transition: background 0.14s ease; }
        .mp2-table tbody tr:hover td { background: #f8fafc; }

        /* Cells */
        .mp2-name-cell {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }
        .mp2-initial {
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
        .mp2-name {
          font-size: 13.5px;
          font-weight: 500;
          color: #0f172a;
          white-space: nowrap;
        }
        .mp2-price-pill {
          font-size: 13.5px;
          font-weight: 600;
          color: #0f172a;
          font-variant-numeric: tabular-nums;
          white-space: nowrap;
        }
        .mp2-desc-cell {
          color: #475569;
          font-size: 13px;
          max-width: 300px;
          line-height: 1.45;
        }
        .mp2-feat-chip {
          display: inline-block;
          font-size: 11.5px;
          font-weight: 500;
          color: #475569;
          background: #f1f5f9;
          padding: 3px 9px;
          border-radius: 6px;
          white-space: nowrap;
          font-variant-numeric: tabular-nums;
        }
        .mp2-muted { color: #cbd5e1; }

        /* Status */
        .mp2-status {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 11.5px;
          font-weight: 500;
          padding: 3px 9px;
          border-radius: 999px;
          white-space: nowrap;
        }
        .mp2-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
        }
        .mp2-status.is-active { background: #ecfdf5; color: #059669; }
        .mp2-status.is-inactive { background: #fef2f2; color: #dc2626; }

        /* Actions */
        .mp2-actions {
          display: inline-flex;
          align-items: center;
          justify-content: flex-end;
          gap: 6px;
        }
        .mp2-icon-btn {
          position: relative;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          background: #ffffff;
          cursor: pointer;
          transition: all 0.15s ease;
          padding: 0;
          font-family: inherit;
        }
        .mp2-icon-edit { color: #475569; }
        .mp2-icon-edit:hover {
          background: #eef2ff;
          border-color: #c7d2fe;
          color: #4f46e5;
        }
        .mp2-icon-on { background: #ecfdf5; border-color: #a7f3d0; color: #059669; }
        .mp2-icon-on:hover { background: #d1fae5; }
        .mp2-icon-off { background: #fffbeb; border-color: #fde68a; color: #b45309; }
        .mp2-icon-off:hover { background: #fef3c7; }
        .mp2-icon-delete { background: #fef2f2; border-color: #fecaca; color: #dc2626; }
        .mp2-icon-delete:hover { background: #fee2e2; }

        .mp2-tip {
          position: absolute;
          bottom: calc(100% + 7px);
          left: 50%;
          transform: translateX(-50%) translateY(4px);
          background: #0f172a;
          color: #fff;
          font-size: 11px;
          font-weight: 500;
          padding: 4px 8px;
          border-radius: 6px;
          white-space: nowrap;
          opacity: 0;
          pointer-events: none;
          transition: all 0.16s ease;
          z-index: 10;
        }
        .mp2-tip::after {
          content: '';
          position: absolute;
          top: 100%;
          left: 50%;
          transform: translateX(-50%);
          border: 4px solid transparent;
          border-top-color: #0f172a;
        }
        .mp2-icon-btn:hover .mp2-tip {
          opacity: 1;
          transform: translateX(-50%) translateY(0);
        }

        /* Empty */
        .mp2-empty {
          padding: 44px 20px;
          text-align: center;
        }
        .mp2-empty-title { font-size: 14.5px; font-weight: 600; color: #0f172a; margin-bottom: 4px; }
        .mp2-empty-sub { font-size: 12.5px; color: #64748b; }

        /* Feature Rows in Modal */
        .mp2-feat-hint {
          font-size: 12px;
          color: #64748b;
          margin: -4px 0 10px;
          line-height: 1.5;
        }
        .mp2-feat-hint strong { color: #0f172a; font-weight: 600; }
        .mp2-feature-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        }
        .mp2-feat-toggle {
          flex-shrink: 0;
          width: 36px;
          height: 36px;
          border-radius: 9px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border: 1.5px solid transparent;
          cursor: pointer;
          transition: all 0.16s ease;
          padding: 0;
        }
        .mp2-feat-toggle.is-positive {
          background: #ecfdf5;
          border-color: #a7f3d0;
          color: #059669;
        }
        .mp2-feat-toggle.is-negative {
          background: #fef2f2;
          border-color: #fecaca;
          color: #dc2626;
        }
        .mp2-feat-input { flex: 1; min-width: 0; }
        .mp2-feat-remove {
          flex-shrink: 0;
          width: 36px;
          height: 36px;
          padding: 0 !important;
        }

        /* Mobile Cards */
        .mp2-mobile {
          display: none;
          flex-direction: column;
          gap: 10px;
          padding: 12px;
        }
        .mp2-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 13px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .mp2-card-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .mp2-card-title {
          font-size: 14.5px;
          font-weight: 600;
          color: #0f172a;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .mp2-card-meta {
          background: #f8fafc;
          border-radius: 9px;
          padding: 10px 12px;
          display: flex;
          flex-direction: column;
          gap: 7px;
        }
        .mp2-card-price-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }
        .mp2-card-price {
          font-size: 20px;
          font-weight: 600;
          color: #4f46e5;
          font-variant-numeric: tabular-nums;
          letter-spacing: -0.02em;
        }
        .mp2-card-desc {
          font-size: 12.5px;
          color: #475569;
          line-height: 1.45;
          padding-top: 6px;
          border-top: 1px solid #e2e8f0;
        }
        .mp2-card-actions {
          display: flex;
          gap: 8px;
          padding-top: 8px;
          border-top: 1px solid #f1f5f9;
        }
        .mp2-icon-flex {
          flex: 1;
          width: auto;
          height: 36px;
        }

        /* Delete Modal */
        .mp2-del-backdrop {
          position: fixed;
          inset: 0;
          z-index: 9999;
          background: rgba(15, 23, 42, 0.55);
          backdrop-filter: blur(4px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
        }
        .mp2-del-modal {
          background: #ffffff;
          border-radius: 16px;
          width: 100%;
          max-width: 400px;
          padding: 24px 22px 20px;
          text-align: center;
          box-shadow: 0 24px 60px -16px rgba(15, 23, 42, 0.35);
        }
        .mp2-del-icon {
          width: 50px;
          height: 50px;
          margin: 0 auto 14px;
          border-radius: 50%;
          background: #fee2e2;
          color: #dc2626;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .mp2-del-title {
          font-size: 18px;
          font-weight: 600;
          color: #0f172a;
          margin: 0 0 6px;
        }
        .mp2-del-desc {
          font-size: 13.5px;
          line-height: 1.55;
          color: #64748b;
          margin: 0 0 16px;
        }
        .mp2-del-desc strong { color: #0f172a; font-weight: 600; }
        .mp2-del-info {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 10px 12px;
          margin-bottom: 14px;
          text-align: left;
        }
        .mp2-del-info-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 12.5px;
          padding: 5px 0;
        }
        .mp2-del-info-row + .mp2-del-info-row { border-top: 1px solid #e2e8f0; }
        .mp2-del-info-row span { color: #64748b; }
        .mp2-del-info-row strong { color: #0f172a; font-weight: 600; }
        .mp2-del-warn {
          background: #fffbeb;
          border: 1px solid #fde68a;
          color: #92400e;
          font-size: 12px;
          line-height: 1.5;
          padding: 9px 11px;
          border-radius: 9px;
          margin-bottom: 14px;
          text-align: left;
        }
        .mp2-del-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }
        .mp2-del-actions .btn { justify-content: center; }

        @media (max-width: 768px) {
          .mp2-desktop { display: none !important; }
          .mp2-mobile { display: flex !important; }
          .mp2-head { align-items: flex-start; }
          .mp2-btn-primary { width: 100%; justify-content: center; height: 38px; }
          .mp2-title { font-size: 19px; }
          .mp2-modal-grid { grid-template-columns: 1fr !important; }
          .mp2-del-actions { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  )
}