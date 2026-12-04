export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'https://98.130.23.135'
export const UPLOADS_BASE = import.meta.env.VITE_UPLOADS_BASE_URL || 'https://98.130.23.135'

export function getMediaUrl(path) {
  if (!path || typeof path !== 'string') return ''
  const trimmed = path.trim()
  if (
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:')
  ) {
    return trimmed
  }
  const base = UPLOADS_BASE.replace(/\/$/, '')
  return trimmed.startsWith('/') ? `${base}${trimmed}` : `${base}/${trimmed}`
}
