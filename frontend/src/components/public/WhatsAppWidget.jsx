import { useState, useEffect } from 'react'

const WHATSAPP_NUMBER = '919965604236'
const DEFAULT_MESSAGE = 'Hi NQube team, I want to know more about creating my website.'

const QUICK_FAQS = [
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
    a: 'Yes, every template is built to look clean across mobile, tablet, and desktop screens.',
  },
  {
    id: 'pricing',
    q: 'Where can I check pricing plans?',
    a: 'Scroll to the Pricing section on our home page, or message us here and we will share the best plan for you.',
  },
]

export default function WhatsAppWidget() {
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
    const finalText = (text || DEFAULT_MESSAGE).trim()
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(finalText)}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const handleSend = (e) => {
    e.preventDefault()
    openWhatsApp(message || DEFAULT_MESSAGE)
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
          {/* Header */}
          <div className="nq-wa-head">
            <div className="nq-wa-head-info">
              <div className="nq-wa-avatar" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.2h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm5.8 14.12c-.24.68-1.42 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.66-.61-2.92-1.26-4.82-4.2-4.96-4.4-.15-.2-1.19-1.58-1.19-3.02 0-1.43.75-2.14 1.02-2.43.27-.29.59-.36.79-.36h.57c.18 0 .43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.03 1.12 1 2.07 1.31 2.36 1.46.29.15.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.66-.15.27.1 1.71.81 2 .95.29.15.49.22.56.34.07.12.07.7-.17 1.38Z" />
                </svg>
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

          {/* Body: Greeting + FAQs */}
          <div className="nq-wa-body">
            <div className="nq-wa-bubble">
              Hi! Need help choosing a template or launching your website? Check common questions below or message us directly.
            </div>

            <div className="nq-wa-faq-label">Common Questions</div>
            <div className="nq-wa-faqs">
              {QUICK_FAQS.map((item) => {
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

          {/* Footer: Input + Send */}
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

      {/* Floating Toggle Button (Logo Only) */}
      <button
        type="button"
        className={`nq-wa-fab ${open ? 'is-open' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close WhatsApp chat' : 'Open WhatsApp chat'}
        aria-expanded={open}
      >
        {!open && <span className="nq-wa-pulse" aria-hidden="true" />}
        {open ? (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        ) : (
          <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.2h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm5.8 14.12c-.24.68-1.42 1.3-1.95 1.38-.5.08-1.13.11-1.82-.11-.42-.13-.96-.31-1.66-.61-2.92-1.26-4.82-4.2-4.96-4.4-.15-.2-1.19-1.58-1.19-3.02 0-1.43.75-2.14 1.02-2.43.27-.29.59-.36.79-.36h.57c.18 0 .43-.07.67.51.24.59.84 2.04.91 2.19.07.15.12.32.02.52-.1.2-.15.32-.29.49-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.76 1.25 1.63 2.03 1.12 1 2.07 1.31 2.36 1.46.29.15.46.12.63-.07.17-.2.73-.85.92-1.14.2-.29.39-.24.66-.15.27.1 1.71.81 2 .95.29.15.49.22.56.34.07.12.07.7-.17 1.38Z" />
          </svg>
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
          width: 58px;
          height: 58px;
          border-radius: 50%;
          border: none;
          background: linear-gradient(135deg, #25d366 0%, #128c7e 100%);
          color: #ffffff;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          box-shadow: 0 10px 26px -6px rgba(18, 140, 126, 0.65);
          transition: transform 0.22s ease, box-shadow 0.22s ease, background 0.22s ease;
        }

        .nq-wa-fab:hover {
          transform: scale(1.06);
          box-shadow: 0 14px 30px -6px rgba(18, 140, 126, 0.78);
        }

        .nq-wa-fab.is-open {
          background: #0f172a;
          box-shadow: 0 10px 24px -6px rgba(15, 23, 42, 0.55);
        }

        .nq-wa-pulse {
          position: absolute;
          inset: 0;
          border-radius: 50%;
          border: 2px solid #25d366;
          animation: nqWaPulse 2s ease-out infinite;
          pointer-events: none;
        }

        @keyframes nqWaPulse {
          0% { transform: scale(1); opacity: 0.75; }
          75% { transform: scale(1.42); opacity: 0; }
          100% { transform: scale(1.42); opacity: 0; }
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
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.18);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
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
          border-color: #25d366;
          background: #ffffff;
        }

        .nq-wa-send {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          border: none;
          background: #25d366;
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
            width: 52px;
            height: 52px;
          }

          .nq-wa-popup {
            width: calc(100vw - 24px);
            max-height: calc(100vh - 96px);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .nq-wa-pulse,
          .nq-wa-popup {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  )
}