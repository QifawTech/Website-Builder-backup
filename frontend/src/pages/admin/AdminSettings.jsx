import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useNotify } from '../../context/NotificationContext'
import { adminApi } from '../../api/adminApi'
import { pricingApi } from '../../api/pricingApi'
import { uploadApi } from '../../api/uploadApi'
import axiosClient from '../../api/axiosClient'
import Modal from '../../components/common/Modal'
import RichEditor from '../../components/admin/RichEditor'

/* ✅ Build full URL for images (fixes broken image) */
const getFullUrl = (url) => {
  if (!url) return ''
  if (url.startsWith('http') || url.startsWith('data:')) return url
  const base = import.meta.env.VITE_API_URL?.replace('/api', '') || 'https://98.130.23.135'
  return `${base}${url}`
}

const DEFAULT_FRONTEND_CONTENT = {
  banner: {
    enabled: false,
    title: '',
    subtitle: '',
    image_url: '',
    button_text: '',
    button_link: '',
  },
  hero: { title: '', accent: '', subtitle: '' },
  about: { title: '', accent: '', description: '' },
  footer: { description: '' },
  contact: { email: '', address: '', phone: '', working_hours: '' },
  social: { instagram: '', twitter: '', facebook: '', linkedin: '' },
}

/* ============ INTER FONT ============ */
const interStyle = {
  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  fontFeatureSettings: "'cv02','cv03','cv04','cv11'",
  WebkitFontSmoothing: 'antialiased',
  MozOsxFontSmoothing: 'grayscale',
}
const headingStyle = {
  ...interStyle,
  fontWeight: 600,
  letterSpacing: '-0.02em',
}

/* ============ AVAILABLE FEATURES SCHEMA ============ */
const AVAILABLE_FEATURES = [
  {
    key: 'qr_code',
    label: 'QR Code Access',
    desc: 'Scannable QR code for website',
    icon: 'qr',
  },
  {
    key: 'whatsapp_button',
    label: 'WhatsApp Button',
    desc: 'Floating WhatsApp chat button',
    icon: 'whatsapp',
  },
]

const PLAN_ACCENTS = ['#4f46e5', '#7c3aed', '#f59e0b', '#06b6d4', '#10b981', '#ef4444']

/* ============ ICONS ============ */
const IconLock = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
)
const IconImage = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
)
const IconFile = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="9" y1="13" x2="15" y2="13" />
    <line x1="9" y1="17" x2="13" y2="17" />
  </svg>
)
const IconEye = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
)
const IconEyeOff = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
)
const IconCheck = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
)
const IconPlus = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
)
const IconGrid = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
)
const IconLayout = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <line x1="3" y1="9" x2="21" y2="9" />
    <line x1="9" y1="21" x2="9" y2="9" />
  </svg>
)
const IconQR = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <path d="M14 14h3v3M21 14v3M14 21h3M21 21h-3" />
  </svg>
)
const IconWhatsApp = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
  </svg>
)

const FEATURE_ICON_MAP = {
  qr: <IconQR size={15} />,
  whatsapp: <IconWhatsApp size={15} />,
}

/* ============ MAIN ============ */
export default function AdminSettings() {
  const { user } = useAuth()
  const notify = useNotify()

  const [tab, setTab] = useState('security')

  /* Username */
  const [newUsername, setNewUsername] = useState(user?.username || '')
  const [savingUsername, setSavingUsername] = useState(false)
  const [showUsernameForm, setShowUsernameForm] = useState(false)

  /* Password */
  const [pwdForm, setPwdForm] = useState({ current: '', next: '', confirm: '' })
  const [savingPwd, setSavingPwd] = useState(false)
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNext, setShowNext] = useState(false)

  /* Site / Branding */
  const [site, setSite] = useState({ logo_url: '', site_name: 'WebsiteBuilder' })
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [savingBrand, setSavingBrand] = useState(false)

  /* Terms & Conditions */
  const [terms, setTerms] = useState([])
  const [termsLoading, setTermsLoading] = useState(false)
  const [termModalOpen, setTermModalOpen] = useState(false)
  const [editingTerm, setEditingTerm] = useState(null)
  const [termForm, setTermForm] = useState({ title: '', slug: '', content: '' })
  const [termSaving, setTermSaving] = useState(false)

  /* Plans & Features */
  const [plans, setPlans] = useState([])
  const [plansLoading, setPlansLoading] = useState(false)
  const [planSaving, setPlanSaving] = useState({})

  /* Frontend Content (including Popup Banner) */
  const [frontendContent, setFrontendContent] = useState(DEFAULT_FRONTEND_CONTENT)
  const [uploadingBanner, setUploadingBanner] = useState(false)
  const [savingFrontend, setSavingFrontend] = useState(false)

  const initials = (user?.username || 'A').charAt(0).toUpperCase()

  useEffect(() => {
    adminApi
      .getSiteSettings()
      .then((res) => setSite((prev) => ({ ...prev, ...(res.data?.data || {}) })))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (tab === 'terms') loadTerms()
  }, [tab])

  useEffect(() => {
    if (tab === 'plans') loadPlans()
  }, [tab])

  useEffect(() => {
    if (tab === 'frontend') loadFrontendContent()
  }, [tab])

  const loadFrontendContent = async () => {
    try {
      const res = await axiosClient.get('/settings/frontend')
      const incoming = res.data?.data?.content
      if (incoming && typeof incoming === 'object') {
        setFrontendContent({
          banner: { ...DEFAULT_FRONTEND_CONTENT.banner, ...(incoming.banner || {}) },
          hero: { ...DEFAULT_FRONTEND_CONTENT.hero, ...(incoming.hero || {}) },
          about: { ...DEFAULT_FRONTEND_CONTENT.about, ...(incoming.about || {}) },
          footer: { ...DEFAULT_FRONTEND_CONTENT.footer, ...(incoming.footer || {}) },
          contact: { ...DEFAULT_FRONTEND_CONTENT.contact, ...(incoming.contact || {}) },
          social: { ...DEFAULT_FRONTEND_CONTENT.social, ...(incoming.social || {}) },
        })
      }
    } catch (e) {
      console.warn('Failed to load frontend content:', e)
    }
  }

  const handleBannerUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      return notify.error('Banner image must be less than 5MB')
    }

    setUploadingBanner(true)
    try {
      const uploadRes = await uploadApi.uploadImage(file)
      const data = uploadRes.data?.data || uploadRes.data || {}
      const bannerUrl = data.url || data.path || data.file_url || data.image_url
      if (!bannerUrl) throw new Error('Upload failed — no URL returned')

      setFrontendContent((prev) => ({
        ...prev,
        banner: { ...prev.banner, image_url: bannerUrl },
      }))
      notify.success('Banner image uploaded! Click Save Frontend Content.')
    } catch (err) {
      notify.error(err?.response?.data?.message || err?.message || 'Banner upload failed')
    } finally {
      setUploadingBanner(false)
      e.target.value = ''
    }
  }

  const saveFrontendContent = async () => {
    setSavingFrontend(true)
    try {
      await axiosClient.put('/settings/frontend', { content: frontendContent })
      notify.success('Frontend content & banner saved!')
    } catch (e) {
      notify.error(e?.response?.data?.message || 'Failed to save frontend content')
    } finally {
      setSavingFrontend(false)
    }
  }

  const loadTerms = async () => {
    setTermsLoading(true)
    try {
      const res = await adminApi.getTerms()
      setTerms(res.data?.data?.terms || [])
    } catch {
      notify.error('Failed to load terms')
    } finally {
      setTermsLoading(false)
    }
  }

  const loadPlans = async () => {
    setPlansLoading(true)
    try {
      const res = await pricingApi.list()
      const list = res.data?.data?.plans || []
      const normalized = list.map((p) => ({
        ...p,
        feature_flags: {
          qr_code: false,
          whatsapp_button: false,
          custom_domain: false,
          priority_support: false,
          unlimited_pages: false,
          ...(p.feature_flags || {}),
        },
      }))
      setPlans(normalized)
    } catch {
      notify.error('Failed to load plans')
    } finally {
      setPlansLoading(false)
    }
  }

  const toggleFeature = (planId, featureKey) => {
    setPlans((prev) =>
      prev.map((p) => {
        const id = p._id || p.id
        if (id !== planId) return p
        return {
          ...p,
          feature_flags: {
            ...p.feature_flags,
            [featureKey]: !p.feature_flags[featureKey],
          },
        }
      })
    )
  }

  const savePlanFeatures = async (plan) => {
    const id = plan._id || plan.id
    if (!id) return

    setPlanSaving((s) => ({ ...s, [id]: true }))
    try {
      await adminApi.updatePlanFeatures(id, plan.feature_flags)
      notify.success(`${plan.name} features saved`)
    } catch (e) {
      notify.error(e?.response?.data?.message || 'Save failed')
    } finally {
      setPlanSaving((s) => ({ ...s, [id]: false }))
    }
  }

  const saveUsername = async () => {
    const u = newUsername.trim()
    if (!u) return notify.error('Username cannot be empty')
    if (u === user?.username) return notify.error('No changes made')
    if (u.length < 3) return notify.error('Username must be at least 3 characters')

    setSavingUsername(true)
    try {
      await adminApi.updateProfile({ username: u })
      notify.success('Username updated')
      setShowUsernameForm(false)
      setTimeout(() => window.location.reload(), 700)
    } catch (e) {
      notify.error(e?.response?.data?.message || 'Update failed')
    } finally {
      setSavingUsername(false)
    }
  }

  const savePassword = async () => {
    const { current, next, confirm } = pwdForm
    if (!current) return notify.error('Enter current password')
    if (!next) return notify.error('Enter new password')
    if (next.length < 6) return notify.error('Password must be at least 6 characters')
    if (next !== confirm) return notify.error('Passwords do not match')
    if (current === next) return notify.error('New password must be different')

    setSavingPwd(true)
    try {
      await adminApi.changePassword({ current_password: current, new_password: next })
      notify.success('Password changed')
      setPwdForm({ current: '', next: '', confirm: '' })
    } catch (e) {
      notify.error(e?.response?.data?.message || 'Password change failed')
    } finally {
      setSavingPwd(false)
    }
  }

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      return notify.error('Logo must be less than 5MB')
    }

    setUploadingLogo(true)
    try {
      const uploadRes = await uploadApi.uploadImage(file)
      const data = uploadRes.data?.data || uploadRes.data || {}
      const logoUrl = data.url || data.path || data.file_url || data.image_url

      if (!logoUrl) throw new Error('Upload failed — no URL returned')

      await adminApi.updateSiteSettings({ logo_url: logoUrl })
      setSite((s) => ({ ...s, logo_url: logoUrl }))
      notify.success('Logo updated! Refresh navbar to see it.')
    } catch (err) {
      notify.error(err?.response?.data?.message || err?.message || 'Upload failed')
    } finally {
      setUploadingLogo(false)
      e.target.value = ''
    }
  }

  const saveBranding = async () => {
    setSavingBrand(true)
    try {
      await adminApi.updateSiteSettings({
        site_name: site.site_name,
        logo_url: site.logo_url,
      })
      notify.success('Branding settings saved')
    } catch (e) {
      notify.error(e?.response?.data?.message || 'Failed to save branding')
    } finally {
      setSavingBrand(false)
    }
  }

  const removeLogo = async () => {
    if (!window.confirm('Remove logo?')) return
    try {
      await adminApi.updateSiteSettings({ logo_url: '' })
      setSite((s) => ({ ...s, logo_url: '' }))
      notify.success('Logo removed')
    } catch {
      notify.error('Failed to remove')
    }
  }

  const openNewTerm = () => {
    setEditingTerm(null)
    setTermForm({ title: '', slug: '', content: '' })
    setTermModalOpen(true)
  }

  const openEditTerm = (t) => {
    setEditingTerm(t)
    setTermForm({ title: t.title || '', slug: t.slug || '', content: t.content || '' })
    setTermModalOpen(true)
  }

  const saveTerm = async () => {
    if (!termForm.title.trim()) return notify.error('Title required')
    if (!termForm.slug.trim()) return notify.error('Slug required')

    setTermSaving(true)
    try {
      if (editingTerm) {
        await adminApi.updateTerm(editingTerm.id, termForm)
        notify.success('Document updated')
      } else {
        await adminApi.createTerm(termForm)
        notify.success('Document created')
      }
      setTermModalOpen(false)
      loadTerms()
    } catch (e) {
      notify.error(e?.response?.data?.message || 'Save failed')
    } finally {
      setTermSaving(false)
    }
  }

  const deleteTerm = async (t) => {
    if (!window.confirm(`Delete "${t.title}"?`)) return
    try {
      await adminApi.deleteTerm(t.id)
      notify.success('Deleted')
      loadTerms()
    } catch {
      notify.error('Delete failed')
    }
  }

  const strength = (() => {
    const p = pwdForm.next
    if (!p) return { level: 0, label: '', color: '#e5e7eb' }
    let score = 0
    if (p.length >= 6) score++
    if (p.length >= 10) score++
    if (/[A-Z]/.test(p)) score++
    if (/[0-9]/.test(p)) score++
    if (/[^A-Za-z0-9]/.test(p)) score++
    if (score <= 2) return { level: 1, label: 'Weak', color: '#ef4444' }
    if (score <= 3) return { level: 2, label: 'Fair', color: '#f59e0b' }
    if (score <= 4) return { level: 3, label: 'Good', color: '#3b82f6' }
    return { level: 4, label: 'Strong', color: '#10b981' }
  })()

  const totalEnabled = plans.reduce(
    (sum, p) => sum + Object.values(p.feature_flags || {}).filter(Boolean).length,
    0
  )

  const TAB_META = [
    { id: 'security', label: 'Security', note: 'Credentials & access', Icon: IconLock },
    { id: 'branding', label: 'Branding', note: 'Logo & brand title', Icon: IconImage },
    { id: 'frontend', label: 'Frontend', note: 'Popup banner & sections', Icon: IconLayout },
    { id: 'terms', label: 'Terms', note: 'Legal policies', Icon: IconFile },
    { id: 'plans', label: 'Plans', note: 'Feature toggles', Icon: IconGrid },
  ]

  return (
    <div className="stx-root" style={interStyle}>
      <div className="stx-header">
        <div>
          <span className="stx-eyebrow">SYSTEM PREFERENCES</span>
          <h1 className="stx-title" style={headingStyle}>Settings</h1>
          <p className="stx-sub">Manage your admin account and site configuration</p>
        </div>
      </div>

      <div className="stx-shell">
        <aside className="stx-rail">
          <div className="stx-id-card">
            <div className="stx-avatar">{initials}</div>
            <div className="stx-id-body">
              <div className="stx-id-name">{user?.username || 'Admin'}</div>
              <div className="stx-id-meta">
                <span className="stx-role-tag">{user?.role || 'admin'}</span>
                {user?.mobile && <span className="stx-phone">{user.mobile}</span>}
              </div>
            </div>
          </div>

          <nav className="stx-nav" aria-label="Settings sections">
            {TAB_META.map(({ id, label, note, Icon }) => {
              const active = tab === id
              return (
                <button
                  key={id}
                  type="button"
                  className={`stx-nav-item ${active ? 'is-active' : ''}`}
                  onClick={() => setTab(id)}
                >
                  <span className="stx-nav-ico">
                    <Icon size={16} />
                  </span>
                  <span className="stx-nav-txt">
                    <span className="stx-nav-label">{label}</span>
                    <span className="stx-nav-note">{note}</span>
                  </span>
                </button>
              )
            })}
          </nav>
        </aside>

        <main className="stx-canvas">
          {/* ================= SECURITY ================= */}
          {tab === 'security' && (
            <div className="stx-stack">
              <div className="stx-box">
                <div className="stx-box-head">
                  <div>
                    <h2 className="stx-box-title">Username</h2>
                    <p className="stx-box-desc">Your admin display name</p>
                  </div>
                  {!showUsernameForm && (
                    <button
                      type="button"
                      className="stx-btn-ghost"
                      onClick={() => {
                        setNewUsername(user?.username || '')
                        setShowUsernameForm(true)
                      }}
                    >
                      Change
                    </button>
                  )}
                </div>

                {!showUsernameForm ? (
                  <div className="stx-pill-field">{user?.username || '—'}</div>
                ) : (
                  <div className="stx-inline-box">
                    <input
                      className="form-control"
                      value={newUsername}
                      onChange={(e) => setNewUsername(e.target.value)}
                      placeholder="New username"
                      style={interStyle}
                      autoFocus
                    />
                    <div className="stx-row-end">
                      <button
                        type="button"
                        className="stx-btn-ghost"
                        onClick={() => setShowUsernameForm(false)}
                        disabled={savingUsername}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="stx-btn-solid"
                        onClick={saveUsername}
                        disabled={savingUsername}
                      >
                        {savingUsername ? 'Saving...' : 'Save'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="stx-box">
                <div className="stx-box-head">
                  <div>
                    <h2 className="stx-box-title">Change Password</h2>
                    <p className="stx-box-desc">Use a strong password that you don&apos;t use elsewhere</p>
                  </div>
                </div>

                <div className="stx-form-col">
                  <div className="form-group">
                    <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Current Password</label>
                    <div className="stx-input-wrap">
                      <input
                        className="form-control"
                        type={showCurrent ? 'text' : 'password'}
                        value={pwdForm.current}
                        onChange={(e) => setPwdForm({ ...pwdForm, current: e.target.value })}
                        placeholder="Enter current password"
                        style={interStyle}
                      />
                      <button
                        type="button"
                        className="stx-eye"
                        onClick={() => setShowCurrent((v) => !v)}
                        tabIndex={-1}
                      >
                        {showCurrent ? <IconEyeOff size={16} /> : <IconEye size={16} />}
                      </button>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>New Password</label>
                    <div className="stx-input-wrap">
                      <input
                        className="form-control"
                        type={showNext ? 'text' : 'password'}
                        value={pwdForm.next}
                        onChange={(e) => setPwdForm({ ...pwdForm, next: e.target.value })}
                        placeholder="At least 6 characters"
                        style={interStyle}
                      />
                      <button
                        type="button"
                        className="stx-eye"
                        onClick={() => setShowNext((v) => !v)}
                        tabIndex={-1}
                      >
                        {showNext ? <IconEyeOff size={16} /> : <IconEye size={16} />}
                      </button>
                    </div>
                    {pwdForm.next && (
                      <div className="stx-meter">
                        <div className="stx-meter-bars">
                          {[1, 2, 3, 4].map((i) => (
                            <span
                              key={i}
                              className="stx-meter-seg"
                              style={{ background: i <= strength.level ? strength.color : '#e7e5e4' }}
                            />
                          ))}
                        </div>
                        <span className="stx-meter-txt" style={{ color: strength.color }}>
                          {strength.label}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="form-group">
                    <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Confirm New Password</label>
                    <input
                      className="form-control"
                      type={showNext ? 'text' : 'password'}
                      value={pwdForm.confirm}
                      onChange={(e) => setPwdForm({ ...pwdForm, confirm: e.target.value })}
                      placeholder="Re-enter new password"
                      style={interStyle}
                    />
                    {pwdForm.confirm && pwdForm.next === pwdForm.confirm && (
                      <div className="stx-feedback is-ok"><IconCheck size={12} /> Passwords match</div>
                    )}
                    {pwdForm.confirm && pwdForm.next !== pwdForm.confirm && (
                      <div className="stx-feedback is-bad">Passwords do not match</div>
                    )}
                  </div>

                  <div className="stx-footer-bar">
                    <button
                      type="button"
                      className="stx-btn-ghost"
                      onClick={() => setPwdForm({ current: '', next: '', confirm: '' })}
                      disabled={savingPwd}
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      className="stx-btn-solid"
                      onClick={savePassword}
                      disabled={savingPwd}
                    >
                      {savingPwd ? 'Updating...' : 'Update Password'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= BRANDING ================= */}
          {tab === 'branding' && (
            <div className="stx-stack">
              <div className="stx-box">
                <div className="stx-box-head">
                  <div>
                    <h2 className="stx-box-title">Site Logo</h2>
                    <p className="stx-box-desc">Upload your brand logo. It will appear in the navbar.</p>
                  </div>
                  {site.logo_url && !uploadingLogo && (
                    <button type="button" className="stx-btn-danger" onClick={removeLogo}>
                      Remove Logo
                    </button>
                  )}
                </div>

                <div className="stx-brand-flex">
                  <div className="stx-logo-frame">
                    {site.logo_url ? (
                      <img src={getFullUrl(site.logo_url)} alt="Logo" />
                    ) : (
                      <span className="stx-logo-glyph">🖼️</span>
                    )}
                  </div>
                  <div className="stx-brand-upload">
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/svg+xml,image/webp"
                      onChange={handleLogoUpload}
                      disabled={uploadingLogo}
                      style={{ fontSize: 13.5, ...interStyle, maxWidth: '100%' }}
                    />
                    <p className="stx-note">PNG, JPG, SVG, or WebP. Recommended 200×60px, max 5MB.</p>
                    {uploadingLogo && <p className="stx-note">Uploading...</p>}
                  </div>
                </div>
              </div>

              <div className="stx-box">
                <div className="stx-box-head">
                  <div>
                    <h2 className="stx-box-title">Site Name</h2>
                    <p className="stx-box-desc">Shown in the navbar next to the logo</p>
                  </div>
                </div>
                <input
                  className="form-control"
                  value={site.site_name}
                  onChange={(e) => setSite({ ...site, site_name: e.target.value })}
                  onBlur={async () => {
                    try {
                      await adminApi.updateSiteSettings({ site_name: site.site_name })
                      notify.success('Site name saved')
                    } catch {
                      notify.error('Failed to save')
                    }
                  }}
                  style={interStyle}
                  placeholder="WebsiteBuilder"
                />
              </div>

              <div className="stx-save-strip">
                <button
                  type="button"
                  className="stx-btn-solid"
                  onClick={saveBranding}
                  disabled={savingBrand || uploadingLogo}
                >
                  <IconCheck size={14} />
                  <span>{savingBrand ? 'Saving...' : 'Save'}</span>
                </button>
              </div>
            </div>
          )}

          {/* ================= FRONTEND CONTENT ================= */}
          {tab === 'frontend' && (
            <div className="stx-stack">
              {/* Popup Banner Control */}
              <div className="stx-box">
                <div className="stx-box-head">
                  <div>
                    <h2 className="stx-box-title">Popup Banner</h2>
                    <p className="stx-box-desc">Control the announcement/promo popup shown on the frontend.</p>
                  </div>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
                    <input
                      type="checkbox"
                      checked={!!frontendContent.banner?.enabled}
                      onChange={(e) =>
                        setFrontendContent((prev) => ({
                          ...prev,
                          banner: { ...prev.banner, enabled: e.target.checked },
                        }))
                      }
                    />
                    <span>{frontendContent.banner?.enabled ? 'Enabled' : 'Disabled'}</span>
                  </label>
                </div>

                <div className="stx-form-col">
                  <div className="stx-two-col">
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Banner Title</label>
                      <input
                        className="form-control"
                        value={frontendContent.banner?.title || ''}
                        onChange={(e) =>
                          setFrontendContent((prev) => ({
                            ...prev,
                            banner: { ...prev.banner, title: e.target.value },
                          }))
                        }
                        placeholder="e.g. Launch Offer"
                        style={interStyle}
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Button Text</label>
                      <input
                        className="form-control"
                        value={frontendContent.banner?.button_text || ''}
                        onChange={(e) =>
                          setFrontendContent((prev) => ({
                            ...prev,
                            banner: { ...prev.banner, button_text: e.target.value },
                          }))
                        }
                        placeholder="e.g. Get Started"
                        style={interStyle}
                      />
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Banner Subtitle</label>
                    <textarea
                      className="form-control"
                      rows={2}
                      value={frontendContent.banner?.subtitle || ''}
                      onChange={(e) =>
                        setFrontendContent((prev) => ({
                          ...prev,
                          banner: { ...prev.banner, subtitle: e.target.value },
                        }))
                      }
                      placeholder="Short popup message"
                      style={interStyle}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Button Link</label>
                    <input
                      className="form-control"
                      value={frontendContent.banner?.button_link || ''}
                      onChange={(e) =>
                        setFrontendContent((prev) => ({
                          ...prev,
                          banner: { ...prev.banner, button_link: e.target.value },
                        }))
                      }
                      placeholder="/pricing or https://..."
                      style={interStyle}
                    />
                  </div>

                  <div className="stx-brand-flex">
                    <div className="stx-logo-frame" style={{ width: 140, height: 84 }}>
                      {frontendContent.banner?.image_url ? (
                        <img src={getFullUrl(frontendContent.banner.image_url)} alt="Banner" />
                      ) : (
                        <span className="stx-logo-glyph">🪧</span>
                      )}
                    </div>
                    <div className="stx-brand-upload">
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/webp"
                        onChange={handleBannerUpload}
                        disabled={uploadingBanner}
                        style={{ fontSize: 13.5, ...interStyle, maxWidth: '100%' }}
                      />
                      <p className="stx-note">
                        {uploadingBanner ? 'Uploading banner...' : 'PNG, JPG, or WebP, max 5MB.'}
                      </p>
                      {frontendContent.banner?.image_url && (
                        <button
                          type="button"
                          className="stx-btn-danger"
                          style={{ marginTop: 8 }}
                          onClick={() =>
                            setFrontendContent((prev) => ({
                              ...prev,
                              banner: { ...prev.banner, image_url: '' },
                            }))
                          }
                        >
                          Remove Banner Image
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="stx-box">
                <div className="stx-box-head">
                  <div>
                    <h2 className="stx-box-title">Hero Section</h2>
                    <p className="stx-box-desc">Edit the main banner text on the homepage.</p>
                  </div>
                </div>
                <div className="stx-form-col">
                  <div className="form-group">
                    <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Title</label>
                    <input
                      className="form-control"
                      value={frontendContent.hero.title}
                      onChange={(e) => setFrontendContent({ ...frontendContent, hero: { ...frontendContent.hero, title: e.target.value } })}
                      style={interStyle}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Accent Text (Colored)</label>
                    <input
                      className="form-control"
                      value={frontendContent.hero.accent}
                      onChange={(e) => setFrontendContent({ ...frontendContent, hero: { ...frontendContent.hero, accent: e.target.value } })}
                      style={interStyle}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Subtitle</label>
                    <textarea
                      className="form-control"
                      rows={3}
                      value={frontendContent.hero.subtitle}
                      onChange={(e) => setFrontendContent({ ...frontendContent, hero: { ...frontendContent.hero, subtitle: e.target.value } })}
                      style={interStyle}
                    />
                  </div>
                </div>
              </div>

              <div className="stx-box">
                <div className="stx-box-head">
                  <div>
                    <h2 className="stx-box-title">About Section</h2>
                    <p className="stx-box-desc">Edit the text shown in the about section.</p>
                  </div>
                </div>
                <div className="stx-form-col">
                  <div className="form-group">
                    <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Title</label>
                    <input
                      className="form-control"
                      value={frontendContent.about.title}
                      onChange={(e) => setFrontendContent({ ...frontendContent, about: { ...frontendContent.about, title: e.target.value } })}
                      style={interStyle}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Accent Text (Colored)</label>
                    <input
                      className="form-control"
                      value={frontendContent.about.accent}
                      onChange={(e) => setFrontendContent({ ...frontendContent, about: { ...frontendContent.about, accent: e.target.value } })}
                      style={interStyle}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Description</label>
                    <textarea
                      className="form-control"
                      rows={4}
                      value={frontendContent.about.description}
                      onChange={(e) => setFrontendContent({ ...frontendContent, about: { ...frontendContent.about, description: e.target.value } })}
                      style={interStyle}
                    />
                  </div>
                </div>
              </div>

              <div className="stx-box">
                <div className="stx-box-head">
                  <div>
                    <h2 className="stx-box-title">Footer Section</h2>
                    <p className="stx-box-desc">Edit the text shown in the footer.</p>
                  </div>
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Description</label>
                  <textarea
                    className="form-control"
                    rows={2}
                    value={frontendContent.footer.description}
                    onChange={(e) => setFrontendContent({ ...frontendContent, footer: { ...frontendContent.footer, description: e.target.value } })}
                    style={interStyle}
                  />
                </div>
              </div>

              <div className="stx-box">
                <div className="stx-box-head">
                  <div>
                    <h2 className="stx-box-title">Contact Section</h2>
                    <p className="stx-box-desc">Edit the contact details shown on the website.</p>
                  </div>
                </div>
                <div className="stx-two-col">
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Email</label>
                    <input
                      className="form-control"
                      value={frontendContent.contact.email}
                      onChange={(e) => setFrontendContent({ ...frontendContent, contact: { ...frontendContent.contact, email: e.target.value } })}
                      style={interStyle}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Phone</label>
                    <input
                      className="form-control"
                      value={frontendContent.contact.phone}
                      onChange={(e) => setFrontendContent({ ...frontendContent, contact: { ...frontendContent.contact, phone: e.target.value } })}
                      style={interStyle}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Address</label>
                    <input
                      className="form-control"
                      value={frontendContent.contact.address}
                      onChange={(e) => setFrontendContent({ ...frontendContent, contact: { ...frontendContent.contact, address: e.target.value } })}
                      style={interStyle}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Working Hours</label>
                    <input
                      className="form-control"
                      value={frontendContent.contact.working_hours}
                      onChange={(e) => setFrontendContent({ ...frontendContent, contact: { ...frontendContent.contact, working_hours: e.target.value } })}
                      style={interStyle}
                    />
                  </div>
                </div>
              </div>

              <div className="stx-box">
                <div className="stx-box-head">
                  <div>
                    <h2 className="stx-box-title">Social Media Links</h2>
                    <p className="stx-box-desc">Edit the social media links shown on the website.</p>
                  </div>
                </div>
                <div className="stx-two-col">
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Instagram URL</label>
                    <input
                      className="form-control"
                      value={frontendContent.social.instagram}
                      onChange={(e) => setFrontendContent({ ...frontendContent, social: { ...frontendContent.social, instagram: e.target.value } })}
                      style={interStyle}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Twitter (X) URL</label>
                    <input
                      className="form-control"
                      value={frontendContent.social.twitter}
                      onChange={(e) => setFrontendContent({ ...frontendContent, social: { ...frontendContent.social, twitter: e.target.value } })}
                      style={interStyle}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Facebook URL</label>
                    <input
                      className="form-control"
                      value={frontendContent.social.facebook}
                      onChange={(e) => setFrontendContent({ ...frontendContent, social: { ...frontendContent.social, facebook: e.target.value } })}
                      style={interStyle}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>LinkedIn URL</label>
                    <input
                      className="form-control"
                      value={frontendContent.social.linkedin}
                      onChange={(e) => setFrontendContent({ ...frontendContent, social: { ...frontendContent.social, linkedin: e.target.value } })}
                      style={interStyle}
                    />
                  </div>
                </div>
              </div>

              <div className="stx-save-strip">
                <button
                  type="button"
                  className="stx-btn-solid"
                  onClick={saveFrontendContent}
                  disabled={savingFrontend || uploadingBanner}
                >
                  <IconCheck size={14} />
                  <span>{savingFrontend ? 'Saving...' : 'Save Frontend Content'}</span>
                </button>
              </div>
            </div>
          )}

          {/* ================= TERMS ================= */}
          {tab === 'terms' && (
            <div className="stx-stack">
              <div className="stx-box">
                <div className="stx-box-head">
                  <div>
                    <h2 className="stx-box-title">Terms &amp; Conditions</h2>
                    <p className="stx-box-desc">Manage legal documents shown in the footer</p>
                  </div>
                  <button type="button" className="stx-btn-solid" onClick={openNewTerm}>
                    <IconPlus size={14} />
                    <span>Add Document</span>
                  </button>
                </div>

                {termsLoading ? (
                  <p className="stx-empty-txt">Loading...</p>
                ) : terms.length === 0 ? (
                  <div className="stx-empty-state">
                    <IconFile size={30} />
                    <p>No documents yet</p>
                    <span>Click &ldquo;Add Document&rdquo; to create one.</span>
                  </div>
                ) : (
                  <div className="stx-terms-stack">
                    {terms.map((t) => (
                      <div key={t.id} className="stx-term-card">
                        <div className="stx-term-ico"><IconFile size={17} /></div>
                        <div className="stx-term-info">
                          <div className="stx-term-name">{t.title}</div>
                          <div className="stx-term-path">/terms/<code>{t.slug}</code></div>
                        </div>
                        <div className="stx-term-btns">
                          <button type="button" className="stx-btn-ghost" onClick={() => openEditTerm(t)}>
                            Edit
                          </button>
                          <button type="button" className="stx-btn-danger" onClick={() => deleteTerm(t)}>
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Modal
                open={termModalOpen}
                onClose={() => setTermModalOpen(false)}
                title={editingTerm ? 'Edit Document' : 'New Document'}
                footer={
                  <>
                    <button className="btn btn-outline" onClick={() => setTermModalOpen(false)} style={{ ...interStyle, fontWeight: 500 }}>
                      Cancel
                    </button>
                    <button className="btn btn-primary" onClick={saveTerm} disabled={termSaving} style={{ ...interStyle, fontWeight: 500 }}>
                      {termSaving ? 'Saving...' : 'Save Document'}
                    </button>
                  </>
                }
              >
                <div className="form-group">
                  <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Title <span className="req">*</span></label>
                  <input
                    className="form-control"
                    value={termForm.title}
                    onChange={(e) => {
                      const title = e.target.value
                      const autoSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
                      setTermForm({ ...termForm, title, slug: editingTerm ? termForm.slug : autoSlug })
                    }}
                    placeholder="e.g. Terms and Conditions"
                    style={interStyle}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Slug (URL) <span className="req">*</span></label>
                  <input
                    className="form-control"
                    value={termForm.slug}
                    onChange={(e) => setTermForm({ ...termForm, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                    placeholder="terms-and-conditions"
                    style={interStyle}
                  />
                  <div className="stx-slug-hint">URL: <code>/terms/{termForm.slug || 'slug'}</code></div>
                </div>
                <div className="form-group">
                  <label className="form-label" style={{ ...interStyle, fontWeight: 500 }}>Content</label>
                  <RichEditor
                    value={termForm.content}
                    onChange={(html) => setTermForm({ ...termForm, content: html })}
                    placeholder="Start writing your document..."
                  />
                </div>
              </Modal>
            </div>
          )}

          {/* ================= PLANS ================= */}
          {tab === 'plans' && (
            <div className="stx-stack">
              <div className="stx-box">
                <div className="stx-box-head" style={{ marginBottom: 14 }}>
                  <div>
                    <h2 className="stx-box-title">Plan Feature Control</h2>
                    <p className="stx-box-desc">Enable or disable features for each plan. Changes apply immediately.</p>
                  </div>
                </div>
                <div className="stx-summary-row">
                  <div className="stx-sum-tile">
                    <div className="stx-sum-val">{plans.length}</div>
                    <div className="stx-sum-lbl">Plans</div>
                  </div>
                  <div className="stx-sum-tile">
                    <div className="stx-sum-val">{AVAILABLE_FEATURES.length}</div>
                    <div className="stx-sum-lbl">Features</div>
                  </div>
                  <div className="stx-sum-tile is-accent">
                    <div className="stx-sum-val">{totalEnabled}</div>
                    <div className="stx-sum-lbl">Enabled</div>
                  </div>
                </div>
              </div>

              {plansLoading ? (
                <p className="stx-empty-txt">Loading plans...</p>
              ) : plans.length === 0 ? (
                <div className="stx-empty-state">
                  <IconGrid size={30} />
                  <p>No plans found</p>
                  <span>Create plans in Pricing section first.</span>
                </div>
              ) : (
                <div className="stx-plans-grid">
                  {plans.map((plan, index) => {
                    const planId = plan._id || plan.id
                    const isSaving = planSaving[planId]
                    const flags = plan.feature_flags || {}
                    const enabledCount = Object.values(flags).filter(Boolean).length
                    const totalCount = AVAILABLE_FEATURES.length
                    const percent = Math.round((enabledCount / totalCount) * 100)
                    const accent = PLAN_ACCENTS[index % PLAN_ACCENTS.length]

                    return (
                      <div key={planId} className="stx-plan-card">
                        <div className="stx-plan-head">
                          <div className="stx-plan-mark" style={{ background: accent }}>
                            {String(plan.name || 'P').charAt(0).toUpperCase()}
                          </div>
                          <div className="stx-plan-titles">
                            <div className="stx-plan-name">{plan.name}</div>
                            <div className="stx-plan-price">₹{Number(plan.price).toLocaleString('en-IN')}</div>
                          </div>
                          <span
                            className="stx-plan-pill"
                            style={{ color: accent, background: `${accent}14`, borderColor: `${accent}36` }}
                          >
                            {enabledCount}/{totalCount}
                          </span>
                        </div>

                        <div className="stx-prog">
                          <div className="stx-prog-bar" style={{ width: `${percent}%`, background: accent }} />
                        </div>

                        <div className="stx-feat-list">
                          {AVAILABLE_FEATURES.map((feat) => {
                            const enabled = !!flags[feat.key]
                            return (
                              <button
                                key={feat.key}
                                type="button"
                                className={`stx-feat-btn ${enabled ? 'is-on' : ''}`}
                                onClick={() => toggleFeature(planId, feat.key)}
                                style={enabled ? { borderColor: `${accent}66`, background: `${accent}0a` } : {}}
                              >
                                <span
                                  className="stx-feat-ico"
                                  style={enabled ? { background: `${accent}1c`, color: accent } : {}}
                                >
                                  {FEATURE_ICON_MAP[feat.icon] || <IconCheck />}
                                </span>
                                <span className="stx-feat-copy">
                                  <span className="stx-feat-title">{feat.label}</span>
                                  <span className="stx-feat-sub">{feat.desc}</span>
                                </span>
                                <span
                                  className={`stx-check ${enabled ? 'is-on' : ''}`}
                                  style={enabled ? { background: accent, borderColor: accent } : {}}
                                >
                                  {enabled && <IconCheck size={11} />}
                                </span>
                              </button>
                            )
                          })}
                        </div>

                        <button
                          type="button"
                          className="stx-plan-submit"
                          onClick={() => savePlanFeatures(plan)}
                          disabled={isSaving}
                          style={{ background: isSaving ? '#a8a29e' : accent }}
                        >
                          {isSaving ? 'Saving...' : 'Save Changes'}
                        </button>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* ============ STUDIO UI STYLES ============ */}
      <style>{`
        .stx-root { max-width: 1120px; width: 100%; box-sizing: border-box; margin: 0 auto; padding: 4px 0 36px; color: #1e293b; }
        .stx-root *, .stx-root *::before, .stx-root *::after { box-sizing: border-box; }
        .stx-header { margin-bottom: 18px; padding-bottom: 14px; border-bottom: 1px solid #e2e8f0; }
        .stx-eyebrow { display: inline-block; font-size: 10.5px; font-weight: 600; letter-spacing: 0.08em; color: #4f46e5; background: #eef2ff; padding: 2px 8px; border-radius: 5px; margin-bottom: 6px; }
        .stx-title { font-size: 22px; color: #0f172a; margin: 0 0 3px; }
        .stx-sub { font-size: 13px; color: #64748b; margin: 0; }
        .stx-shell { display: grid; grid-template-columns: 248px minmax(0, 1fr); gap: 20px; align-items: start; width: 100%; }
        .stx-rail { display: flex; flex-direction: column; gap: 12px; position: sticky; top: 16px; min-width: 0; }
        .stx-id-card { background: linear-gradient(135deg, #f8faff 0%, #eef2ff 100%); color: #0f172a; border-radius: 14px; padding: 13px 14px; display: flex; align-items: center; gap: 11px; border: 1px solid #c7d2fe; min-width: 0; }
        .stx-avatar { width: 40px; height: 40px; border-radius: 11px; background: linear-gradient(135deg, #4f46e5, #7c3aed); color: #ffffff; font-size: 16px; font-weight: 600; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .stx-id-body { min-width: 0; flex: 1; }
        .stx-id-name { font-size: 14px; font-weight: 600; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .stx-id-meta { display: flex; align-items: center; gap: 6px; margin-top: 3px; flex-wrap: wrap; }
        .stx-role-tag { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; background: #ffffff; border: 1px solid #c7d2fe; color: #4f46e5; padding: 1px 7px; border-radius: 999px; }
        .stx-phone { font-size: 11px; color: #64748b; font-variant-numeric: tabular-nums; }
        .stx-nav { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 6px; display: flex; flex-direction: column; gap: 2px; max-width: 100%; }
        .stx-nav-item { display: flex; align-items: center; gap: 10px; width: 100%; padding: 9px 11px; border-radius: 10px; border: 1px solid transparent; background: transparent; color: #475569; cursor: pointer; text-align: left; font-family: inherit; transition: all 0.15s ease; }
        .stx-nav-item:hover { background: #ffffff; color: #0f172a; }
        .stx-nav-item.is-active { background: #ffffff; border-color: #c7d2fe; color: #4f46e5; box-shadow: 0 2px 6px rgba(79, 70, 229, 0.07); }
        .stx-nav-ico { width: 30px; height: 30px; border-radius: 8px; background: #f1f5f9; color: #64748b; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .stx-nav-item.is-active .stx-nav-ico { background: #eef2ff; color: #4f46e5; }
        .stx-nav-txt { display: flex; flex-direction: column; min-width: 0; }
        .stx-nav-label { font-size: 13px; font-weight: 600; line-height: 1.25; }
        .stx-nav-note { font-size: 11px; color: #94a3b8; margin-top: 1px; }
        .stx-canvas { min-width: 0; width: 100%; }
        .stx-stack { display: flex; flex-direction: column; gap: 16px; min-width: 0; }
        .stx-box { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 18px 20px; box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03); min-width: 0; }
        .stx-box-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding-bottom: 12px; margin-bottom: 14px; border-bottom: 1px solid #f1f5f9; flex-wrap: wrap; }
        .stx-box-title { font-size: 15px; font-weight: 600; color: #0f172a; margin: 0; }
        .stx-box-desc { font-size: 12.5px; color: #64748b; margin: 2px 0 0; }
        .stx-btn-solid { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 36px; padding: 0 15px; border-radius: 9px; border: none; background: #4f46e5; color: #ffffff; font-size: 12.5px; font-weight: 500; font-family: inherit; cursor: pointer; white-space: nowrap; transition: background 0.15s ease; }
        .stx-btn-solid:hover:not(:disabled) { background: #4338ca; }
        .stx-btn-solid:disabled { opacity: 0.55; cursor: not-allowed; }
        .stx-btn-ghost { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 34px; padding: 0 13px; border-radius: 9px; border: 1px solid #e2e8f0; background: #ffffff; color: #334155; font-size: 12.5px; font-weight: 500; font-family: inherit; cursor: pointer; white-space: nowrap; transition: all 0.14s ease; }
        .stx-btn-ghost:hover:not(:disabled) { background: #f8fafc; border-color: #cbd5e1; color: #0f172a; }
        .stx-btn-danger { display: inline-flex; align-items: center; justify-content: center; gap: 5px; height: 32px; padding: 0 12px; border-radius: 8px; border: 1px solid #fecaca; background: #fef2f2; color: #dc2626; font-size: 12px; font-weight: 500; font-family: inherit; cursor: pointer; white-space: nowrap; }
        .stx-btn-danger:hover { background: #fee2e2; }
        .stx-pill-field { padding: 10px 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; font-size: 13.5px; font-weight: 600; color: #0f172a; }
        .stx-inline-box { display: flex; flex-direction: column; gap: 10px; }
        .stx-row-end { display: flex; justify-content: flex-end; gap: 8px; }
        .stx-form-col { display: flex; flex-direction: column; gap: 14px; }
        .stx-input-wrap { position: relative; }
        .stx-input-wrap .form-control { padding-right: 40px; }
        .stx-eye { position: absolute; right: 8px; top: 50%; transform: translateY(-50%); width: 30px; height: 30px; border: none; background: transparent; color: #64748b; border-radius: 7px; display: inline-flex; align-items: center; justify-content: center; cursor: pointer; }
        .stx-eye:hover { background: #f1f5f9; color: #0f172a; }
        .stx-meter { display: flex; align-items: center; gap: 10px; margin-top: 8px; }
        .stx-meter-bars { display: flex; gap: 4px; flex: 1; }
        .stx-meter-seg { flex: 1; height: 4px; border-radius: 999px; transition: background 0.2s ease; }
        .stx-meter-txt { font-size: 11px; font-weight: 700; text-transform: uppercase; }
        .stx-feedback { display: inline-flex; align-items: center; gap: 5px; font-size: 12px; font-weight: 600; margin-top: 6px; }
        .stx-feedback.is-ok { color: #059669; }
        .stx-feedback.is-bad { color: #dc2626; }
        .stx-footer-bar { display: flex; justify-content: flex-end; gap: 8px; padding-top: 10px; border-top: 1px solid #f1f5f9; }
        .stx-brand-flex { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
        .stx-logo-frame { width: 104px; height: 104px; border-radius: 14px; background: #f8fafc; border: 1.5px dashed #cbd5e1; display: flex; align-items: center; justify-content: center; overflow: hidden; flex-shrink: 0; }
        .stx-logo-frame img { width: 100%; height: 100%; object-fit: contain; padding: 10px; }
        .stx-logo-glyph { font-size: 34px; opacity: 0.6; }
        .stx-brand-upload { flex: 1; min-width: 0; }
        .stx-note { font-size: 12px; color: #64748b; margin: 7px 0 0; line-height: 1.5; }
        .stx-save-strip { display: flex; justify-content: flex-end; padding: 12px 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; }
        .stx-two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        .stx-empty-txt { padding: 24px; text-align: center; color: #64748b; font-size: 13px; margin: 0; }
        .stx-empty-state { padding: 36px 16px; text-align: center; color: #94a3b8; display: flex; flex-direction: column; align-items: center; gap: 6px; background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 12px; }
        .stx-empty-state p { margin: 4px 0 0; font-size: 14px; font-weight: 600; color: #334155; }
        .stx-empty-state span { font-size: 12.5px; color: #64748b; }
        .stx-terms-stack { display: flex; flex-direction: column; gap: 10px; }
        .stx-term-card { display: flex; align-items: center; gap: 12px; padding: 13px 14px; border: 1px solid #e2e8f0; border-radius: 11px; background: #f8fafc; }
        .stx-term-ico { width: 36px; height: 36px; border-radius: 9px; background: #eef2ff; color: #4f46e5; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .stx-term-info { flex: 1; min-width: 0; }
        .stx-term-name { font-size: 13.5px; font-weight: 600; color: #0f172a; }
        .stx-term-path { font-size: 12px; color: #64748b; margin-top: 2px; word-break: break-all; }
        .stx-term-path code { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 11px; color: #4f46e5; background: #eef2ff; padding: 1px 6px; border-radius: 4px; }
        .stx-term-btns { display: inline-flex; gap: 6px; flex-shrink: 0; }
        .stx-slug-hint { font-size: 12px; color: #64748b; margin-top: 6px; }
        .stx-slug-hint code { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; color: #4f46e5; background: #eef2ff; padding: 2px 7px; border-radius: 5px; }
        .stx-summary-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
        .stx-sum-tile { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 11px; padding: 12px 8px; text-align: center; }
        .stx-sum-tile.is-accent { background: #eef2ff; border-color: #c7d2fe; }
        .stx-sum-val { font-size: 20px; font-weight: 700; color: #0f172a; font-variant-numeric: tabular-nums; }
        .stx-sum-tile.is-accent .stx-sum-val { color: #4f46e5; }
        .stx-sum-lbl { font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: #64748b; margin-top: 3px; }
        .stx-plans-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; }
        .stx-plan-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
        .stx-plan-head { display: flex; align-items: center; gap: 10px; }
        .stx-plan-mark { width: 38px; height: 38px; border-radius: 10px; color: #ffffff; font-size: 15px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .stx-plan-titles { flex: 1; min-width: 0; }
        .stx-plan-name { font-size: 14px; font-weight: 600; color: #0f172a; }
        .stx-plan-price { font-size: 12px; color: #64748b; font-variant-numeric: tabular-nums; margin-top: 1px; }
        .stx-plan-pill { font-size: 11px; font-weight: 700; padding: 3px 9px; border-radius: 999px; border: 1px solid; font-variant-numeric: tabular-nums; }
        .stx-prog { height: 5px; background: #f1f5f9; border-radius: 999px; overflow: hidden; }
        .stx-prog-bar { height: 100%; border-radius: 999px; transition: width 0.3s ease; }
        .stx-feat-list { display: flex; flex-direction: column; gap: 7px; flex: 1; }
        .stx-feat-btn { display: flex; align-items: center; gap: 10px; width: 100%; padding: 9px 11px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; cursor: pointer; text-align: left; font-family: inherit; transition: all 0.14s ease; }
        .stx-feat-btn:hover { background: #f1f5f9; border-color: #cbd5e1; }
        .stx-feat-ico { width: 30px; height: 30px; border-radius: 8px; background: #e2e8f0; color: #475569; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .stx-feat-copy { flex: 1; min-width: 0; display: flex; flex-direction: column; }
        .stx-feat-title { font-size: 12.5px; font-weight: 600; color: #0f172a; }
        .stx-feat-sub { font-size: 11px; color: #64748b; }
        .stx-check { width: 20px; height: 20px; border-radius: 6px; border: 1.5px solid #cbd5e1; background: #ffffff; color: #ffffff; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .stx-plan-submit { width: 100%; padding: 10px; border: none; border-radius: 9px; color: #ffffff; font-size: 12.5px; font-weight: 600; font-family: inherit; cursor: pointer; margin-top: auto; transition: opacity 0.15s ease; }
        .stx-plan-submit:hover:not(:disabled) { opacity: 0.92; }
        .stx-plan-submit:disabled { cursor: not-allowed; }
        @media (max-width: 860px) {
          .stx-shell { grid-template-columns: 1fr; gap: 14px; }
          .stx-rail { position: static; }
          .stx-nav { flex-direction: row; overflow-x: auto; padding: 5px; -webkit-overflow-scrolling: touch; }
          .stx-nav-item { width: auto; flex-shrink: 0; padding: 7px 11px; }
          .stx-nav-note { display: none; }
          .stx-two-col, .stx-plans-grid { grid-template-columns: 1fr; }
        }
        @media (max-width: 640px) {
          .stx-box { padding: 14px; border-radius: 12px; }
          .stx-title { font-size: 19px; }
          .stx-id-card { padding: 11px 12px; border-radius: 12px; }
          .stx-avatar { width: 36px; height: 36px; font-size: 14px; border-radius: 9px; }
          .stx-term-card { flex-wrap: wrap; padding: 12px; }
          .stx-term-btns { width: 100%; }
          .stx-term-btns button { flex: 1; }
          .stx-row-end, .stx-footer-bar { flex-direction: column-reverse; }
          .stx-row-end button, .stx-footer-bar button, .stx-save-strip button { width: 100%; }
        }
      `}</style>
    </div>
  )
}