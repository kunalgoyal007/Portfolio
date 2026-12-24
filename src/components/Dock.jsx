import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import styles from './Dock.module.css'
import { canvasBus } from './Multiplayer'

/*
  Site navigation as a canvas tool dock, fixed to the bottom of the screen.
  Pencil, sticky notes, shapes etc. are the page sections; the pointer and
  frame cells switch canvas modes; "+" opens the outbound links.
*/

const SECTIONS = ['home', 'work', 'logos', 'experience', 'contact']

const MORE = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/kunal-goyal-164594216/' },
  { label: 'Behance', href: 'https://www.behance.net/kunalgoyal5' },
  { label: 'WhatsApp', href: 'https://wa.me/918005733551' },
  { label: 'Email', href: 'mailto:kgoyal0302@gmail.com' },
]

// The section crossing the middle of the screen (the last one at page end)
function useActiveSection() {
  const [active, setActive] = useState('home')
  useEffect(() => {
    const check = () => {
      const doc = document.documentElement
      if (window.scrollY > 0 && window.scrollY + window.innerHeight >= doc.scrollHeight - 4) {
        setActive('contact')
        return
      }
      let current = 'home'
      SECTIONS.forEach((id) => {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= window.innerHeight / 2) current = id
      })
      setActive(current)
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [])
  return active
}

function go(e, id) {
  const el = document.getElementById(id)
  if (!el || e.metaKey || e.ctrlKey || e.shiftKey) return
  e.preventDefault()
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  // the footer is about one screen tall: land on its end so the dock clears it
  const toEnd = id === 'contact' && el.offsetHeight < window.innerHeight * 1.15
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: toEnd ? 'end' : 'start' })
  window.history.replaceState(null, '', id === 'home' ? window.location.pathname : `#${id}`)
}

function Tool({ id, label, active, className, children }) {
  return (
    <a
      href={`#${id}`}
      className={`${styles.tool} ${className} ${active === id ? styles.on : ''}`}
      aria-current={active === id ? 'true' : undefined}
      aria-label={label}
      onClick={(e) => go(e, id)}
    >
      {children}
      <span className={styles.tip} aria-hidden="true">
        {label}
      </span>
    </a>
  )
}

const Pencil = () => (
  <svg viewBox="0 0 56 92" width="56" height="92" aria-hidden="true">
    <defs>
      <linearGradient id="dockPencil" x1="0" x2="1">
        <stop offset="0" stopColor="#5a5a5a" />
        <stop offset="0.45" stopColor="#8b8b8b" />
        <stop offset="1" stopColor="#4c4c4c" />
      </linearGradient>
    </defs>
    <path d="M22 24 2 92h52L34 24Z" fill="url(#dockPencil)" />
    <path className={styles.nib} d="M28 2c1 0 1.600.7 2 2l4.500 20q-6.500 3-13 0L26 4c.4-1.300 1-2 2-2Z" />
  </svg>
)

const Notes = () => (
  <svg viewBox="0 0 76 70" width="76" height="70" aria-hidden="true">
    <rect className={styles.noteBack} x="8" y="14" width="56" height="60" rx="2" fill="#d9b558" />
    <rect className={styles.noteMid} x="10" y="10" width="56" height="62" rx="2" fill="#e8c468" />
    <path d="M28 4h42a2 2 0 0 1 2 2v66H12V20Z" fill="#f7d57d" />
    <path d="M28 4v13a3 3 0 0 1-3 3H12Z" fill="#fff0c2" />
    <path d="M26 34h32M26 43h24" stroke="#b28f35" strokeWidth="3" strokeLinecap="round" />
  </svg>
)

const Shapes = () => (
  <svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true" fill="#5d5d5d" stroke="#a5a5a5" strokeWidth="1.500">
    <circle className={styles.s1} cx="16" cy="15" r="10" />
    <rect className={styles.s2} x="34" y="6" width="19" height="19" rx="1.500" />
    <path className={styles.s3} d="M16 33 27 53H5Z" strokeLinejoin="round" />
    <path className={styles.s4} d="M43.500 32l3 7.500 7.500 3-7.500 3-3 7.500-3-7.500-7.500-3 7.500-3Z" strokeLinejoin="round" />
  </svg>
)

const Stickers = () => (
  <svg viewBox="0 0 132 68" width="132" height="68" aria-hidden="true">
    {/* wavy badge */}
    <g className={styles.stBadge}>
      <path
        d="M45 22l5 3 6-1 2 6 5 3-1 6 3 5-4 5-1 6-6 1-4 5-6-2-6 2-4-5-6-1-1-6-4-5 3-5-1-6 5-3 2-6 6 1Z"
        fill="#5fa8a4"
        stroke="#fff"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M38 40v3M51 40v3M37 49q7.500 6 15 0" stroke="#143b39" strokeWidth="2.600" strokeLinecap="round" fill="none" />
    </g>
    {/* card */}
    <g className={styles.stCard}>
      <rect x="77" y="18" width="46" height="46" rx="2" fill="#fff" stroke="#0d99ff" strokeWidth="1.500" />
      <text x="82" y="33" className={styles.stText}>
        <tspan fill="#0d99ff">Let&apos;s</tspan>
        <tspan x="82" dy="12">make</tspan>
        <tspan x="82" dy="12">it real</tspan>
      </text>
    </g>
    {/* ribbon */}
    <g className={styles.stRibbon}>
      <path d="M4 14q34-14 70-4l-3 7 5 8q-36-10-70 4l2-8Z" fill="#ffc53d" stroke="#fff" strokeWidth="1.500" strokeLinejoin="round" />
      <text x="16" y="21" className={styles.stHand} transform="rotate(-4 40 18)">
        say hello!
      </text>
    </g>
  </svg>
)

export default function Dock() {
  const active = useActiveSection()
  const [mode, setMode] = useState(null)
  const [more, setMore] = useState(false)
  const moreRef = useRef(null)

  useEffect(() => canvasBus.on('mode', setMode), [])

  // close the "+" menu on Escape or an outside click
  useEffect(() => {
    if (!more) return
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      setMore(false)
      moreRef.current?.querySelector('button')?.focus()
    }
    const onDown = (e) => !moreRef.current?.contains(e.target) && setMore(false)
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [more])

  const toggle = (m) => canvasBus.emit('toggle', m)

  return (
    <nav className={styles.dock} aria-label="Main" data-canvas-ui>
      <div className={styles.modes}>
        <button
          type="button"
          className={!mode ? styles.modeOn : ''}
          aria-pressed={!mode}
          aria-label="Browse"
          onClick={() => mode && toggle(mode)}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
            <path d="m5 4 14 6-6 2.500L10.500 19Z" stroke="currentColor" strokeWidth="1.800" strokeLinejoin="round" />
          </svg>
          <span className={styles.tip} aria-hidden="true">Browse</span>
        </button>
        <button
          type="button"
          className={mode === 'outline' ? styles.modeOn : ''}
          aria-pressed={mode === 'outline'}
          aria-label="Outline view"
          onClick={() => toggle('outline')}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
            <path d="M4 9V6a2 2 0 0 1 2-2h3M15 4h3a2 2 0 0 1 2 2v3M20 15v3a2 2 0 0 1-2 2h-3M9 20H6a2 2 0 0 1-2-2v-3" stroke="currentColor" strokeWidth="1.800" strokeLinecap="round" />
          </svg>
          <span className={styles.tip} aria-hidden="true">Outline view</span>
        </button>
      </div>

      <div className={styles.group}>
        <Tool id="home" label="Home" active={active} className={styles.pencil}>
          <span className={styles.art}><Pencil /></span>
        </Tool>
        <Tool id="work" label="Selected work" active={active} className={styles.notes}>
          <span className={styles.art}><Notes /></span>
        </Tool>
        <Tool id="logos" label="Logos & print" active={active} className={styles.shapes}>
          <span className={styles.art}><Shapes /></span>
        </Tool>
      </div>

      <div className={`${styles.group} ${styles.icons}`}>
        <Tool id="experience" label="Experience" active={active} className={styles.icon}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
            <path d="M4 8.500h16v10.500H4ZM9 8.500V5h6v3.500M4 13h16M12 12v2.500" stroke="currentColor" strokeWidth="1.600" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
        </Tool>
        <button
          type="button"
          className={`${styles.tool} ${styles.icon} ${mode === 'comment' ? styles.on : ''}`}
          aria-pressed={mode === 'comment'}
          aria-label="Leave a comment"
          onClick={() => toggle('comment')}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
            <path d="M12 4a8 8 0 0 1 0 16H4v-8a8 8 0 0 1 8-8Z" stroke="currentColor" strokeWidth="1.600" strokeLinejoin="round" />
          </svg>
          <span className={styles.tip} aria-hidden="true">Leave a comment</span>
        </button>
        <a
          className={`${styles.tool} ${styles.icon} ${styles.resume}`}
          href="/Kunal_Goyal_Resume.pdf"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Resume (opens in a new tab)"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
            <path d="M6 3.500h8l4.500 4.500v12.500H6ZM14 3.500V8h4.500M9 12.500h6M9 16h4" stroke="currentColor" strokeWidth="1.600" strokeLinejoin="round" strokeLinecap="round" />
          </svg>
          <span className={styles.tip} aria-hidden="true">Resume</span>
        </a>
      </div>

      <div className={styles.group}>
        <Tool id="contact" label="Contact" active={active} className={styles.stickers}>
          <Stickers />
        </Tool>
      </div>

      <div className={`${styles.group} ${styles.more}`} ref={moreRef}>
        <button
          type="button"
          className={`${styles.tool} ${styles.icon} ${more ? styles.moreOn : ''}`}
          aria-expanded={more}
          aria-controls="dock-more"
          aria-label="More links"
          onClick={() => setMore((v) => !v)}
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
            <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" />
          </svg>
          {!more && <span className={styles.tip} aria-hidden="true">More links</span>}
        </button>
        <AnimatePresence>
          {more && (
            <motion.ul
              id="dock-more"
              className={styles.menu}
              initial={{ opacity: 0, y: 10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.16 }}
            >
              {MORE.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    onClick={() => setMore(false)}
                    {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    {l.label} <span aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
    </nav>
  )
}
