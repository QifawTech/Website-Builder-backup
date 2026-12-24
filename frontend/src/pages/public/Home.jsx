import { useEffect, useState, useRef, useCallback } from 'react'
import { useLocation } from 'react-router-dom'
import Hero from '../../components/public/Hero'
import AboutSection from '../../components/public/AboutSection'
import HowItWorks from '../../components/public/HowItWorks'
import WhyChooseUs from '../../components/public/WhyChooseUs'
import PricingSection from '../../components/public/PricingSection'
import FAQSection from '../../components/public/FAQSection'
import ContactSection from '../../components/public/ContactSection'
import CategoriesSection from '../../components/public/CategoriesSection'

const BANNER_STORAGE_KEY = 'nqube_admin_banners'

/* ✅ Timing constants — innum slow / fast venumna inga mattum change pannikkalam */
const BANNER_INITIAL_DELAY_MS = 700
const BANNER_EXIT_MS = 400
const BANNER_BETWEEN_GAP_MS = 550

const loadActiveBanners = () => {
  try {
    const raw = localStorage.getItem(BANNER_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    if (!Array.isArray(parsed)) return []
    return parsed.filter((b) => b && b.active && b.imageUrl)
  } catch {
    return []
  }
}

const isSafeBannerLink = (url) => {
  if (!url || typeof url !== 'string') return false
  return /^(https?:\/\/|\/)/i.test(url.trim())
}

const WHATSAPP_NUMBER = '919965604236'
const DEFAULT_WA_MESSAGE = 'Hi NQube team, I want to know more about creating my website.'

const WHATSAPP_FAQS = [
  {
    id: 'create',
    q: 'How do I create my website?',
    a: 'Sign up, pick a template for your category, fill in your details in the form, and complete payment to go live.',
  },
  {
    id: 'nocode',
    q: 'Do I need coding or design skills?',
    a: 'No code, no prompt, and no drag & drop needed. Everything is generated automatically from your form details.',
  },
  {
    id: 'mobile',
    q: 'Will my website work on mobile?',
    a: 'Yes, every template is designed to look clean across mobile, tablet, and desktop screens.',
  },
  {
    id: 'pricing',
    q: 'Where can I check pricing plans?',
    a: 'Scroll to the Pricing section on this page, or message us here and we will share the best plan for you.',
  },
]

const WA_OUTER_BUBBLE_PATH =
  'M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157z'

const WA_OFFICIAL_GLYPH_PATH =
  'M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z'

function OfficialWhatsAppLogo({ size = 56, variant = 'color' }) {
  if (variant === 'pulse') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="-10 20 468 472"
        aria-hidden="true"
        style={{ display: 'block' }}
      >
        <path d={WA_OUTER_BUBBLE_PATH} fill="#25D366" />
      </svg>
    )
  }

  if (variant === 'white') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="-10 20 468 472"
        fill="currentColor"
        aria-hidden="true"
        style={{ display: 'block' }}
      >
        <path d={WA_OFFICIAL_GLYPH_PATH} />
      </svg>
    )
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="-10 20 468 472"
      aria-hidden="true"
      style={{ display: 'block' }}
    >
      <path
        d={WA_OUTER_BUBBLE_PATH}
        fill="#25D366"
        transform="translate(224 256) scale(0.95) translate(-224 -256)"
      />
      <path d={WA_OFFICIAL_GLYPH_PATH} fill="#FFFFFF" />
    </svg>
  )
}

export default function Home() {
  const location = useLocation()

  /* ✅ Handle scroll when coming from another page */
  useEffect(() => {
    const scrollToId = location.state?.scrollTo
    if (!scrollToId) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    setTimeout(() => {
      const el = document.getElementById(scrollToId)
      if (el) {
        const NAVBAR_HEIGHT = 70
        const top = el.getBoundingClientRect().top + window.pageYOffset - NAVBAR_HEIGHT
        window.scrollTo({ top, behavior: 'smooth' })
      }
    }, 100)
  }, [location.state])

  return (
    <div style={{ background: '#ffffff', minHeight: '100vh', overflowX: 'hidden' }}>
      <Hero />
      <AboutSection />
      <HowItWorks />
      <WhyChooseUs />

      {/* ✅ Categories Section */}
      <CategoriesSection />

      <PricingSection />
      <FAQSection />
      <ContactSection />

      {/* ❌ Andha 80px white space div ah remove pannitten */}

      {/* ✅ Floating WhatsApp Toggle Button (Official Logo + FAQs) */}
      <WhatsAppFloatingWidget />

      {/* ✅ Promo Banner Popup (Calm, professional, image-only, 1 by 1) */}
      <BannerPopupModal />
    </div>
  )
}

function BannerPopupModal() {
  const [banners, setBanners] = useState([])
  const [sequenceActive, setSequenceActive] = useState(false)
  const [shouldRender, setShouldRender] = useState(false)
  const [isVisible, setIsVisible] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)

  const bannersRef = useRef([])
  const currentIndexRef = useRef(0)
  const isVisibleRef = useRef(false)
  const isClosingRef = useRef(false)
  const openTimerRef = useRef(null)
  const closeTimerRef = useRef(null)
  const nextTimerRef = useRef(null)
  const rafRef = useRef(null)

  const clearTimers = useCallback(() => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
    if (nextTimerRef.current) {
      clearTimeout(nextTimerRef.current)
      nextTimerRef.current = null
    }
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  /* ✅ Double rAF ensures initial hidden frame paints before CSS transition plays */
  const revealSmoothly = useCallback((delayMs) => {
    openTimerRef.current = setTimeout(() => {
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = requestAnimationFrame(() => {
          isVisibleRef.current = true
          setIsVisible(true)
        })
      })
    }, delayMs)
  }, [])

  const handleClose = useCallback(() => {
    if (isClosingRef.current || !isVisibleRef.current) return
    isClosingRef.current = true
    clearTimers()

    isVisibleRef.current = false
    setIsVisible(false)

    closeTimerRef.current = setTimeout(() => {
      setShouldRender(false)
      const nextIdx = currentIndexRef.current + 1

      if (nextIdx < bannersRef.current.length) {
        nextTimerRef.current = setTimeout(() => {
          currentIndexRef.current = nextIdx
          setCurrentIndex(nextIdx)
          setShouldRender(true)
          isClosingRef.current = false
          revealSmoothly(50)
        }, BANNER_BETWEEN_GAP_MS)
      } else {
        setSequenceActive(false)
        isClosingRef.current = false
      }
    }, BANNER_EXIT_MS)
  }, [clearTimers, revealSmoothly])

  /* ✅ Load active banners on every mount / page refresh, show 1 by 1 calmly */
  useEffect(() => {
    const syncBanners = () => {
      clearTimers()
      isClosingRef.current = false
      isVisibleRef.current = false

      const active = loadActiveBanners()
      bannersRef.current = active
      currentIndexRef.current = 0
      setBanners(active)
      setCurrentIndex(0)

      if (active.length === 0) {
        setIsVisible(false)
        setShouldRender(false)
        setSequenceActive(false)
        return
      }

      setSequenceActive(true)
      setShouldRender(true)
      setIsVisible(false)
      revealSmoothly(BANNER_INITIAL_DELAY_MS)
    }

    syncBanners()

    const handleStorage = (e) => {
      if (e.key === BANNER_STORAGE_KEY) {
        syncBanners()
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => {
      clearTimers()
      window.removeEventListener('storage', handleStorage)
    }
  }, [clearTimers, revealSmoothly])

  /* ✅ Keep background scroll locked across the whole 1-by-1 popup sequence */
  useEffect(() => {
    if (!sequenceActive) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [sequenceActive])

  /* ✅ Close current banner on Escape key */
  useEffect(() => {
    if (!shouldRender) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [shouldRender, handleClose])

  if (!shouldRender || banners.length === 0) return null

  const current = banners[currentIndex]
  if (!current) return null

  const safeLink = isSafeBannerLink(current.link) ? current.link.trim() : ''
  const isExternal = safeLink.startsWith('http')

  const imgElement = (
    <img
      src={current.imageUrl}
      alt="Promotional Banner"
      className="nq-bn-pop-img"
      draggable={false}
    />
  )

  return (
    <div
      className={`nq-bn-pop-overlay ${isVisible ? 'is-visible' : 'is-closing'}`}
      role="dialog"
      aria-modal="true"
      aria-label="Promotional Banner"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose()
      }}
    >
      <div key={current.id || currentIndex} className="nq-bn-pop-dialog">
        <button
          type="button"
          className="nq-bn-pop-close"
          onClick={handleClose}
          aria-label="Close banner popup"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {safeLink ? (
          <a
            href={safeLink}
            target={isExternal ? '_blank' : undefined}
            rel={isExternal ? 'noopener noreferrer' : undefined}
            className="nq-bn-pop-img-link"
          >
            {imgElement}
          </a>
        ) : (
          imgElement
        )}
      </div>

      <style>{`
        .nq-bn-pop-overlay {
          position: fixed;
          inset: 0;
          z-index: 10050;
          background: rgba(15, 23, 42, 0.62);
          backdrop-filter: blur(0px);
          -webkit-backdrop-filter: blur(0px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          opacity: 0;
          pointer-events: none;
          transition:
            opacity 0.56s cubic-bezier(0.22, 1, 0.36, 1),
            backdrop-filter 0.56s cubic-bezier(0.22, 1, 0.36, 1),
            -webkit-backdrop-filter 0.56s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .nq-bn-pop-overlay.is-visible {
          opacity: 1;
          pointer-events: auto;
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
        }

        .nq-bn-pop-overlay.is-closing {
          transition:
            opacity 0.38s cubic-bezier(0.4, 0, 0.2, 1),
            backdrop-filter 0.38s cubic-bezier(0.4, 0, 0.2, 1),
            -webkit-backdrop-filter 0.38s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .nq-bn-pop-dialog {
          position: relative;
          width: fit-content;
          max-width: min(760px, 100%);
          max-height: 84vh;
          border-radius: 18px;
          overflow: hidden;
          line-height: 0;
          background: transparent;
          box-shadow:
            0 24px 64px -16px rgba(15, 23, 42, 0.48),
            0 0 0 1px rgba(255, 255, 255, 0.16);
          opacity: 0;
          transform: translateY(18px) scale(0.96);
          will-change: transform, opacity;
          transition:
            opacity 0.6s cubic-bezier(0.16, 1, 0.3, 1),
            transform 0.68s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .nq-bn-pop-overlay.is-visible .nq-bn-pop-dialog {
          opacity: 1;
          transform: translateY(0) scale(1);
        }

        .nq-bn-pop-overlay.is-closing .nq-bn-pop-dialog {
          opacity: 0;
          transform: translateY(10px) scale(0.975);
          transition:
            opacity 0.32s cubic-bezier(0.4, 0, 0.2, 1),
            transform 0.36s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .nq-bn-pop-img-link {
          display: block;
          line-height: 0;
          text-decoration: none;
        }

        .nq-bn-pop-img {
          display: block;
          max-width: 100%;
          max-height: 84vh;
          width: auto;
          height: auto;
          object-fit: contain;
          user-select: none;
        }

        .nq-bn-pop-close {
          position: absolute;
          top: 12px;
          right: 12px;
          z-index: 5;
          width: 34px;
          height: 34px;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.32);
          background: rgba(15, 23, 42, 0.56);
          color: #ffffff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          line-height: 1;
          opacity: 0;
          backdrop-filter: blur(6px);
          -webkit-backdrop-filter: blur(6px);
          box-shadow: 0 4px 14px rgba(15, 23, 42, 0.25);
          transition:
            opacity 0.35s ease,
            transform 0.28s cubic-bezier(0.16, 1, 0.3, 1),
            background 0.22s ease;
        }

        .nq-bn-pop-overlay.is-visible .nq-bn-pop-close {
          opacity: 1;
          transition-delay: 0.14s, 0s, 0s;
        }

        .nq-bn-pop-close:hover {
          background: rgba(15, 23, 42, 0.86);
          transform: scale(1.06);
        }

        .nq-bn-pop-close:active {
          transform: scale(0.94);
        }

        @media (max-width: 640px) {
          .nq-bn-pop-overlay {
            padding: 16px;
          }

          .nq-bn-pop-dialog {
            border-radius: 14px;
            max-height: 80vh;
          }

          .nq-bn-pop-img {
            max-height: 80vh;
          }

          .nq-bn-pop-close {
            width: 32px;
            height: 32px;
            top: 9px;
            right: 9px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .nq-bn-pop-overlay,
          .nq-bn-pop-dialog,
          .nq-bn-pop-close {
            transition: none !important;
          }
        }
      `}</style>
    </div>
  )
}

function WhatsAppFloatingWidget() {
  const [open, setOpen] = useState(false)
  const [activeFaq, setActiveFaq] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const openWhatsApp = (text) => {
    const finalText = (text || DEFAULT_WA_MESSAGE).trim()
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(finalText)}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const handleSend = (e) => {
    e.preventDefault()
    openWhatsApp(message || DEFAULT_WA_MESSAGE)
    setMessage('')
  }

  return (
    <div className="nq-wa-root">
      {open && (
        <div
          className="nq-wa-popup"
          role="dialog"
          aria-label="WhatsApp Support Chat"
        >
          <div className="nq-wa-head">
            <div className="nq-wa-head-info">
              <div className="nq-wa-avatar" aria-hidden="true">
                <OfficialWhatsAppLogo size={24} variant="white" />
              </div>
              <div>
                <div className="nq-wa-title">NQube Support</div>
                <div className="nq-wa-status">
                  <span className="nq-wa-online-dot" />
                  Replies quickly on WhatsApp
                </div>
              </div>
            </div>
            <button
              type="button"
              className="nq-wa-close"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp popup"
            >
              ×
            </button>
          </div>

          <div className="nq-wa-body">
            <div className="nq-wa-bubble">
              Hi! Need help choosing a template or launching your website? Check common questions below or message us directly.
            </div>

            <div className="nq-wa-faq-label">Common Questions</div>
            <div className="nq-wa-faqs">
              {WHATSAPP_FAQS.map((item) => {
                const isExpanded = activeFaq === item.id
                return (
                  <div key={item.id} className="nq-wa-faq-item">
                    <button
                      type="button"
                      className={`nq-wa-faq-q ${isExpanded ? 'is-open' : ''}`}
                      onClick={() => setActiveFaq(isExpanded ? null : item.id)}
                    >
                      <span>{item.q}</span>
                      <span className="nq-wa-faq-icon">{isExpanded ? '−' : '+'}</span>
                    </button>
                    {isExpanded && (
                      <div className="nq-wa-faq-a">
                        <p>{item.a}</p>
                        <button
                          type="button"
                          className="nq-wa-faq-ask"
                          onClick={() => openWhatsApp(`Hi, I have a question: ${item.q}`)}
                        >
                          Ask on WhatsApp →
                        </button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          <form className="nq-wa-foot" onSubmit={handleSend}>
            <input
              type="text"
              className="nq-wa-input"
              placeholder="Type your message..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
            <button
              type="submit"
              className="nq-wa-send"
              aria-label="Send message on WhatsApp"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className={`nq-wa-fab ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close WhatsApp chat' : 'Open WhatsApp chat'}
        aria-expanded={open}
      >
        {!open && (
          <span className="nq-wa-pulse" aria-hidden="true">
            <OfficialWhatsAppLogo size="100%" variant="pulse" />
          </span>
        )}
        {open ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <span className="nq-wa-logo-wrap">
            <OfficialWhatsAppLogo size="100%" variant="color" />
          </span>
        )}
      </button>

      <style>{`
        .nq-wa-root {
          position: fixed;
          right: 22px;
          bottom: 22px;
          z-index: 9999;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 12px;
        }

        .nq-wa-fab {
          position: relative;
          isolation: isolate;
          width: 60px;
          height: 60px;
          padding: 0;
          border: none;
          background: transparent;
          color: #ffffff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: transform 0.22s ease, background 0.22s ease, box-shadow 0.22s ease;
          animation: nqWaFloat 3s ease-in-out infinite;
        }

        .nq-wa-logo-wrap {
          position: relative;
          z-index: 2;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
          filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.22))
            drop-shadow(0 6px 14px rgba(37, 211, 102, 0.35));
        }

        .nq-wa-fab:hover {
          transform: scale(1.08);
        }

        .nq-wa-fab.is-open {
          width: 52px;
          height: 52px;
          border-radius: 50%;
          background: #0f172a;
          box-shadow: 0 10px 24px -6px rgba(15, 23, 42, 0.55);
          animation: none;
        }

        .nq-wa-fab.is-open:hover {
          transform: scale(1.06);
        }

        @keyframes nqWaFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }

        .nq-wa-pulse {
          position: absolute;
          inset: 0;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: nqWaPulse 2s ease-out infinite;
          pointer-events: none;
        }

        @keyframes nqWaPulse {
          0% { transform: scale(0.98); opacity: 0.55; }
          75% { transform: scale(1.36); opacity: 0; }
          100% { transform: scale(1.36); opacity: 0; }
        }

        .nq-wa-popup {
          width: 340px;
          max-width: calc(100vw - 24px);
          max-height: min(520px, calc(100vh - 110px));
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 18px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 20px 50px -12px rgba(15, 23, 42, 0.28);
          animation: nqWaSlideUp 0.22s ease-out;
        }

        @keyframes nqWaSlideUp {
          from { opacity: 0; transform: translateY(12px) scale(0.97); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        .nq-wa-head {
          background: linear-gradient(135deg, #075e54 0%, #128c7e 100%);
          color: #ffffff;
          padding: 14px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
        }

        .nq-wa-head-info {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
        }

        .nq-wa-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #25D366;
          color: #ffffff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.16);
        }

        .nq-wa-title {
          font-size: 14.5px;
          font-weight: 700;
          line-height: 1.25;
        }

        .nq-wa-status {
          font-size: 11.5px;
          opacity: 0.9;
          display: inline-flex;
          align-items: center;
          gap: 5px;
          margin-top: 2px;
        }

        .nq-wa-online-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #4ade80;
          display: inline-block;
        }

        .nq-wa-close {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          border: none;
          background: rgba(255, 255, 255, 0.14);
          color: #ffffff;
          font-size: 20px;
          line-height: 1;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .nq-wa-close:hover {
          background: rgba(255, 255, 255, 0.25);
        }

        .nq-wa-body {
          padding: 14px;
          background: #f0f2f5;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .nq-wa-bubble {
          background: #ffffff;
          color: #0f172a;
          font-size: 13px;
          line-height: 1.5;
          padding: 10px 12px;
          border-radius: 4px 12px 12px 12px;
          box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
        }

        .nq-wa-faq-label {
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: #64748b;
          margin-top: 2px;
        }

        .nq-wa-faqs {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .nq-wa-faq-item {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          overflow: hidden;
        }

        .nq-wa-faq-q {
          width: 100%;
          padding: 9px 11px;
          border: none;
          background: #ffffff;
          color: #0f172a;
          font-size: 12.5px;
          font-weight: 600;
          text-align: left;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          cursor: pointer;
          font-family: inherit;
        }

        .nq-wa-faq-q:hover,
        .nq-wa-faq-q.is-open {
          background: #f8fafc;
          color: #075e54;
        }

        .nq-wa-faq-icon {
          font-size: 15px;
          font-weight: 700;
          color: #128c7e;
          flex-shrink: 0;
        }

        .nq-wa-faq-a {
          padding: 0 11px 10px;
          font-size: 12px;
          line-height: 1.48;
          color: #475569;
          background: #f8fafc;
        }

        .nq-wa-faq-a p {
          margin: 0 0 8px;
        }

        .nq-wa-faq-ask {
          border: none;
          background: transparent;
          color: #128c7e;
          font-size: 12px;
          font-weight: 700;
          padding: 0;
          cursor: pointer;
          font-family: inherit;
        }

        .nq-wa-faq-ask:hover {
          text-decoration: underline;
        }

        .nq-wa-foot {
          padding: 10px 12px;
          background: #ffffff;
          border-top: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .nq-wa-input {
          flex: 1;
          min-width: 0;
          padding: 9px 12px;
          font-size: 13px;
          color: #0f172a;
          background: #f8fafc;
          border: 1px solid #cbd5e1;
          border-radius: 999px;
          outline: none;
          font-family: inherit;
        }

        .nq-wa-input:focus {
          border-color: #25D366;
          background: #ffffff;
        }

        .nq-wa-send {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: none;
          background: #25D366;
          color: #ffffff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          transition: background 0.18s ease, transform 0.18s ease;
        }

        .nq-wa-send:hover {
          background: #128c7e;
          transform: scale(1.04);
        }

        @media (max-width: 640px) {
          .nq-wa-root {
            right: 14px;
            bottom: 14px;
          }

          .nq-wa-fab {
            width: 54px;
            height: 54px;
          }

          .nq-wa-fab.is-open {
            width: 48px;
            height: 48px;
          }

          .nq-wa-popup {
            width: calc(100vw - 24px);
            max-height: calc(100vh - 96px);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .nq-wa-fab,
          .nq-wa-pulse,
          .nq-wa-popup {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  )
}