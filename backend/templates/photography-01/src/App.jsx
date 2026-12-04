import { useEffect, useState } from 'react'
import PhotographyTemplate from './PhotographyTemplate'

const getImgUrl = (path) => {
  if (!path || typeof path !== 'string') return ''
  const trimmed = path.trim()
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
    return trimmed
  }
  const base = (window.__UPLOADS_BASE__ || 'https://d24e11dzjriy3b.cloudfront.net').replace(/\/$/, '')
  if (trimmed.startsWith('/uploads/')) return `${base}${trimmed}`
  if (trimmed.startsWith('uploads/')) return `${base}/${trimmed}`
  if (trimmed.startsWith('/')) return `${base}/uploads${trimmed}`
  return `${base}/uploads/${trimmed}`
}

const buildFallbackFavicon = (label) => {
  const initials = String(label || 'N')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'N'
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6366f1"/><stop offset="100%" stop-color="#a855f7"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#g)"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="#ffffff" font-family="Arial,sans-serif" font-weight="700" font-size="28">${initials}</text></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

export default function App() {
  const [config, setConfig] = useState(null)

  useEffect(() => {
    if (typeof window !== 'undefined' && window.__SITE_DATA__) {
      setConfig(window.__SITE_DATA__)
    } else {
      setConfig({})
    }
  }, [])

  useEffect(() => {
    if (!config || typeof document === 'undefined') return
    const username = (typeof window !== 'undefined' && window.__SITE_USERNAME__) || config.username || ''
    const title = (
      username ||
      config.gym_name ||
      config.clinic_name ||
      config.company_name ||
      config.salon_name ||
      config.institute_name ||
      config.studio_name ||
      config.photographer_name ||
      config.full_name ||
      'Website'
    )
    document.title = title

    const rawLogo = config.logo || config.profile_image
    const iconHref = rawLogo ? getImgUrl(rawLogo) : buildFallbackFavicon(title)
    let link = document.querySelector("link[rel~='icon']")
    if (!link) {
      link = document.createElement('link')
      link.rel = 'icon'
      document.head.appendChild(link)
    }
    link.removeAttribute('type')
    link.href = iconHref
  }, [config])

  if (!config) return <div style={{ height: '100vh', background: '#111' }}></div>

  return <PhotographyTemplate data={config} />
}
