import { useState, useEffect } from 'react'
import { Outlet, NavLink, useNavigate, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { adminApi } from '../api/adminApi'
import {
  IconDashboard, IconUsers, IconCategory, IconTemplate,
  IconPricing, IconWebsite, IconPayment, IconSettings,
  IconLogout, IconChevronLeft, IconChevronRight,
} from '../components/admin/Icons'
import './admin-layout.css'

/* ============================================================
   INLINE ICONS
   ============================================================ */
const IconEnquiry = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
)

/* ✅ Image URL Helper */
const getFullUrl = (url) => {
  if (!url) return ''
  if (url.startsWith('http') || url.startsWith('data:')) return url
  const base = import.meta.env.VITE_UPLOADS_BASE_URL 
    || import.meta.env.VITE_API_URL?.replace('/api', '') 
    || 'https://98.130.23.135'
  return `${base}${url.startsWith('/') ? url : `/${url}`}`
}

/* ============================================================
   SIDEBAR NAV SECTIONS
   ============================================================ */
const NAV_SECTIONS = [
  {
    label: 'Main',
    links: [
      { to: '/admin', label: 'Dashboard', end: true, Icon: IconDashboard },
    ],
  },
  {
    label: 'Manage',
    links: [
      { to: '/admin/users', label: 'Users', Icon: IconUsers },
      { to: '/admin/categories', label: 'Categories', Icon: IconCategory },
      { to: '/admin/templates', label: 'Templates', Icon: IconTemplate },
      { to: '/admin/pricing', label: 'Pricing', Icon: IconPricing },
    ],
  },
  {
    label: 'Operations',
    links: [
      { to: '/admin/websites', label: 'Websites', Icon: IconWebsite },
      { to: '/admin/payments', label: 'Payments', Icon: IconPayment },
      { to: '/admin/enquiries', label: 'Enquiries', Icon: IconEnquiry },
    ],
  },
  {
    label: 'System',
    links: [
      { to: '/admin/settings', label: 'Settings', Icon: IconSettings },
    ],
  },
]

const interFont = {
  fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  WebkitFontSmoothing: 'antialiased',
  MozOsxFontSmoothing: 'grayscale',
}

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem('wb_admin_sidebar_collapsed') === '1'
  })
  const [mobileOpen, setMobileOpen] = useState(false)

  // ✅ Site Settings State
  const [site, setSite] = useState(() => {
    try {
      const cached = localStorage.getItem('wb_site_settings')
      return cached ? JSON.parse(cached) : { logo_url: '', site_name: 'WebsiteBuilder' }
    } catch {
      return { logo_url: '', site_name: 'WebsiteBuilder' }
    }
  })

  // ✅ Fetch Site Settings
  useEffect(() => {
    adminApi.getSiteSettings()
      .then((res) => {
        const data = res.data?.data
        if (data) {
          setSite(data)
          localStorage.setItem('wb_site_settings', JSON.stringify(data))
        }
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    localStorage.setItem('wb_admin_sidebar_collapsed', collapsed ? '1' : '0')
  }, [collapsed])

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [mobileOpen])

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  const initials = (user?.username || 'A').charAt(0).toUpperCase()

  // ✅ Dynamic Brand Component (Fixed for collapse)
  const BrandLogo = () => (
    <div style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: collapsed ? 'center' : 'flex-start',
      gap: collapsed ? '0' : '11px',
      width: '100%',
      overflow: 'hidden'
    }}>
      {site.logo_url ? (
        <img
          src={getFullUrl(site.logo_url)}
          alt={site.site_name || 'Logo'}
          style={{ 
            height: '36px', 
            width: '36px', 
            objectFit: 'contain', 
            flexShrink: 0,
            borderRadius: '9px'
          }}
          onError={(e) => { e.target.style.display = 'none' }}
        />
      ) : (
        <div className="admin-brand-mark" style={{ flexShrink: 0 }}>
          {(site.site_name || 'WebsiteBuilder').charAt(0).toUpperCase()}
        </div>
      )}
      
      {!collapsed && (
        <div className="admin-brand-text" style={{ overflow: 'hidden', whiteSpace: 'nowrap', minWidth: 0 }}>
          <div className="admin-brand-name" style={interFont}>
            {site.site_name || 'WebsiteBuilder'}
          </div>
          <div className="admin-brand-role" style={interFont}>Super Admin</div>
        </div>
      )}
    </div>
  )

  return (
    <div className={`admin-shell ${collapsed ? 'is-collapsed' : ''} ${mobileOpen ? 'is-mobile-open' : ''}`} style={interFont}>

      {/* ─── Mobile topbar ─── */}
      <header className="admin-mobile-topbar" style={interFont}>
        <button className="admin-mobile-toggle" onClick={() => setMobileOpen(true)} aria-label="Open menu">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="4" y1="7" x2="20" y2="7" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="17" x2="20" y2="17" />
          </svg>
        </button>
        <Link to="/" className="admin-mobile-brand" style={interFont}>
          {site.site_name || 'WebsiteBuilder'}
        </Link>
        <div className="admin-mobile-avatar">{initials}</div>
      </header>

      {/* ─── Mobile backdrop ─── */}
      <div className="admin-backdrop" onClick={() => setMobileOpen(false)} aria-hidden="true" />

      {/* ─── Sidebar ─── */}
      <aside className="admin-sidebar" style={interFont}>

        <div className="admin-brand">
          <Link to="/" className="admin-brand-link" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', width: '100%', minWidth: 0 }}>
            <BrandLogo /> 
          </Link>

          <button className="admin-mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <nav className="admin-nav">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label} className="admin-nav-section">
              {!collapsed && (
                <div className="admin-nav-section-label" style={{ ...interFont, fontWeight: 600, letterSpacing: '0.09em', fontSize: '10px' }}>
                  {section.label}
                </div>
              )}
              {collapsed && <div className="admin-nav-section-divider" />}

              <ul className="admin-nav-list">
                {section.links.map(({ to, label, end, Icon }) => (
                  <li key={to}>
                    <NavLink
                      to={to}
                      end={end}
                      className={({ isActive }) => `admin-nav-item ${isActive ? 'is-active' : ''}`}
                      title={collapsed ? label : undefined}
                      style={({ isActive }) => ({
                        ...interFont,
                        fontSize: '13.5px',
                        fontWeight: isActive ? 600 : 500,
                      })}
                    >
                      <span className="admin-nav-item-icon"><Icon size={18} /></span>
                      <span className="admin-nav-item-label">{label}</span>
                      <span className="admin-nav-item-badge" />
                      {collapsed && <span className="admin-nav-tooltip">{label}</span>}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="admin-user">
          <div className="admin-user-card">
            <div className="admin-user-avatar">{initials}</div>
            {!collapsed && (
              <div className="admin-user-info" style={interFont}>
                <div className="admin-user-name" style={{ ...interFont, fontSize: '13px', fontWeight: 600 }}>
                  {user?.username || 'Admin'}
                </div>
                <div className="admin-user-role" style={{ ...interFont, fontSize: '10.5px', fontWeight: 500 }}>
                  Super Admin
                </div>
              </div>
            )}
            <button className="admin-user-logout" onClick={handleLogout} title="Logout" aria-label="Logout" style={interFont}>
              <IconLogout size={15} />
              {!collapsed && <span>Logout</span>}
            </button>
          </div>
        </div>

        <button
          className="admin-collapse-btn"
          onClick={() => setCollapsed((c) => !c)}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <IconChevronRight size={14} /> : <IconChevronLeft size={14} />}
        </button>
      </aside>

      <main className="admin-main">
        <div className="admin-main-inner">
          <Outlet />
        </div>
      </main>

      {/* ============ MODERN SIDEBAR UI POLISH ============ */}
      <style>{`
        .admin-sidebar {
          background: linear-gradient(180deg, #0b0f1e 0%, #090d1a 100%) !important;
          border-right: 1px solid rgba(148, 163, 184, 0.12) !important;
          box-shadow: 4px 0 24px -12px rgba(2, 6, 23, 0.45) !important;
        }
        .admin-brand {
          padding: 18px 16px !important;
          border-bottom: 1px solid rgba(148, 163, 184, 0.1) !important;
          min-height: 70px;
          display: flex;
          align-items: center;
        }
        .admin-brand-mark {
          width: 36px;
          height: 36px;
          border-radius: 10px;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%) !important;
          color: #ffffff !important;
          font-weight: 700;
          font-size: 15px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 6px 16px -4px rgba(99, 102, 241, 0.55);
        }
        .admin-brand-name {
          color: #f8fafc !important;
          font-size: 14.5px !important;
          font-weight: 600 !important;
          letter-spacing: -0.015em;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .admin-brand-role {
          color: #818cf8 !important;
          font-size: 10px !important;
          font-weight: 600 !important;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          margin-top: 2px;
        }
        .admin-nav {
          padding: 12px 10px !important;
          gap: 14px;
        }
        .admin-nav-section-label {
          color: #64748b !important;
          padding: 0 10px 6px !important;
          text-transform: uppercase;
        }
        .admin-nav-list {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }
        .admin-nav-item {
          position: relative;
          border-radius: 10px !important;
          padding: 9px 11px !important;
          color: #94a3b8 !important;
          transition: all 0.16s ease !important;
        }
        .admin-nav-item:hover {
          background: rgba(255, 255, 255, 0.05) !important;
          color: #f1f5f9 !important;
        }
        .admin-nav-item.is-active {
          background: linear-gradient(90deg, rgba(99, 102, 241, 0.2) 0%, rgba(139, 92, 246, 0.08) 100%) !important;
          color: #ffffff !important;
          border: 1px solid rgba(129, 140, 248, 0.28) !important;
        }
        .admin-nav-item.is-active::before {
          content: '';
          position: absolute;
          left: 0;
          top: 7px;
          bottom: 7px;
          width: 3px;
          border-radius: 0 3px 3px 0;
          background: #818cf8;
        }
        .admin-nav-item.is-active .admin-nav-item-icon {
          color: #a5b4fc !important;
        }
        .admin-user {
          padding: 12px !important;
          border-top: 1px solid rgba(148, 163, 184, 0.1) !important;
        }
        .admin-user-card {
          background: rgba(255, 255, 255, 0.04) !important;
          border: 1px solid rgba(148, 163, 184, 0.12) !important;
          border-radius: 12px !important;
          padding: 10px !important;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .admin-user-avatar {
          width: 34px;
          height: 34px;
          border-radius: 9px;
          background: linear-gradient(135deg, #4f46e5, #06b6d4) !important;
          color: #ffffff !important;
          font-weight: 600;
          font-size: 13px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .admin-user-info {
          flex: 1;
          min-width: 0;
        }
        .admin-user-name {
          color: #f8fafc !important;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .admin-user-role {
          color: #94a3b8 !important;
          margin-top: 1px;
        }
        .admin-user-logout {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 6px 9px !important;
          border-radius: 8px !important;
          background: rgba(239, 68, 68, 0.1) !important;
          border: 1px solid rgba(239, 68, 68, 0.25) !important;
          color: #fca5a5 !important;
          cursor: pointer;
          transition: all 0.15s ease !important;
          flex-shrink: 0;
        }
        .admin-user-logout:hover {
          background: rgba(239, 68, 68, 0.2) !important;
          color: #ffffff !important;
        }
        .admin-collapse-btn {
          background: #1e293b !important;
          color: #cbd5e1 !important;
          border: 1px solid rgba(148, 163, 184, 0.22) !important;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25) !important;
          transition: all 0.15s ease !important;
        }
        .admin-collapse-btn:hover {
          background: #4f46e5 !important;
          color: #ffffff !important;
          border-color: #6366f1 !important;
        }
        .admin-mobile-topbar {
          background: #0b0f1e !important;
          border-bottom: 1px solid rgba(148, 163, 184, 0.14) !important;
        }
        .admin-mobile-brand {
          color: #f8fafc !important;
          font-weight: 600 !important;
        }
        .admin-mobile-avatar {
          background: linear-gradient(135deg, #6366f1, #8b5cf6) !important;
          color: #ffffff !important;
          font-weight: 600;
        }
      `}</style>
    </div>
  )
}