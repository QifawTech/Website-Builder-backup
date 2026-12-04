import { useEffect } from 'react'

/**
 * Adds 'is-visible' class to elements with 'reveal' class when they enter viewport.
 * Re-runs whenever deps change.
 */
export default function useScrollReveal(deps = []) {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    if (!els.length) return

    if (typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.classList.add('is-visible'))
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            io.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.02, rootMargin: '0px' }
    )

    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, deps)
}
