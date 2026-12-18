import { useEffect, useRef, useState } from 'react'
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from 'framer-motion'
import styles from './Contact.module.css'
import { fadeUp, stagger, viewportOnce } from '../lib/motion'

const EMAIL = 'kgoyal0302@gmail.com'

const LINKS = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/kunal-goyal-164594216/' },
  { label: 'Behance', href: 'https://www.behance.net/kunalgoyal5' },
  { label: 'Resume', href: 'https://drive.google.com/file/d/1R5gW7l2pDrZCd3xUPj-3e41wVgF24YYc/view?usp=sharing' },
  { label: 'WhatsApp', href: 'https://wa.me/918005733551' },
]

const LINES = ["Let's make something", 'people remember.']

/* ── Headline: letters lift and turn blue as the cursor passes ── */
function MagneticHeadline({ reduce }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el || reduce) return
    const letters = [...el.querySelectorAll('[data-l]')]
    let frame = 0
    let pointer = null

    const paint = () => {
      frame = 0
      for (const l of letters) {
        let pull = 0
        if (pointer) {
          const r = l.getBoundingClientRect()
          const dx = pointer.x - (r.left + r.width / 2)
          const dy = pointer.y - (r.top + r.height / 2)
          pull = Math.max(0, 1 - Math.hypot(dx, dy) / 160)
        }
        l.style.transform = `translateY(${(-18 * pull).toFixed(1)}px) rotate(${(-6 * pull).toFixed(1)}deg)`
        l.style.color = pull > 0.35 ? '#3b82f6' : ''
      }
    }
    const onMove = (e) => {
      pointer = { x: e.clientX, y: e.clientY }
      if (!frame) frame = requestAnimationFrame(paint)
    }
    const onLeave = () => {
      pointer = null
      if (!frame) frame = requestAnimationFrame(paint)
    }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(frame)
    }
  }, [reduce])

  return (
    <motion.h2 ref={ref} className={styles.heading} variants={fadeUp} aria-label={LINES.join(' ')}>
      {LINES.map((line, li) => (
        <span key={li} className={styles.line} aria-hidden="true">
          {line.split(' ').map((word, wi) => (
            <span key={wi} className={styles.word}>
              {[...word].map((ch, ci) => (
                <span key={ci} data-l className={styles.letter}>
                  {ch}
                </span>
              ))}
            </span>
          ))}
        </span>
      ))}
    </motion.h2>
  )
}

/* ── Round CTA that leans toward the cursor ── */
function MagneticButton({ reduce }) {
  const ref = useRef(null)
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.6 })
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18, mass: 0.6 })

  const onMove = (e) => {
    if (reduce) return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * 0.35)
    y.set((e.clientY - (r.top + r.height / 2)) * 0.35)
  }
  const reset = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <div className={styles.magnetZone} onPointerMove={onMove} onPointerLeave={reset}>
      <motion.a
        ref={ref}
        href={`mailto:${EMAIL}`}
        className={styles.hello}
        style={{ x, y }}
        whileTap={{ scale: 0.94 }}
      >
        <svg className={styles.ring} viewBox="0 0 200 200" aria-hidden="true">
          <defs>
            <path id="helloRing" d="M100,100 m-82,0 a82,82 0 1,1 164,0 a82,82 0 1,1 -164,0" />
          </defs>
          <text>
            {/* textLength = ring circumference (2π × 82), so the loop closes exactly */}
            <textPath href="#helloRing" startOffset="0" textLength="512" lengthAdjust="spacing">
              open to new roles ✦ product &amp; brand ✦ based in india ✦
            </textPath>
          </text>
        </svg>
        <span className={styles.helloLabel}>
          Say hello
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M7 17 17 7M9 7h8v8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </motion.a>
    </div>
  )
}

/* ── Copy-to-clipboard email ── */
function CopyEmail() {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 1800)
    return () => clearTimeout(t)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
      setCopied(true)
    } catch {
      window.location.href = `mailto:${EMAIL}`
    }
  }

  return (
    <button type="button" className={styles.copy} onClick={copy}>
      <span className={styles.copyEmail}>{EMAIL}</span>
      <span className={styles.copyState} aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={copied ? 'done' : 'idle'}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -10, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className={copied ? styles.copied : undefined}
          >
            {copied ? 'copied ✓' : 'copy'}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  )
}

/* ── Links with the sliding blue selection box ── */
function SelectLinks() {
  const [active, setActive] = useState(null)
  return (
    <nav className={styles.links} aria-label="Elsewhere" onPointerLeave={() => setActive(null)}>
      {LINKS.map((l) => (
        <a
          key={l.label}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.link}
          onPointerEnter={() => setActive(l.label)}
          onFocus={() => setActive(l.label)}
          onBlur={() => setActive(null)}
        >
          {active === l.label && (
            <motion.span
              layoutId="footerSelection"
              className={styles.selection}
              transition={{ type: 'spring', stiffness: 420, damping: 34 }}
            >
              <i className={styles.hTL} />
              <i className={styles.hTR} />
              <i className={styles.hBL} />
              <i className={styles.hBR} />
            </motion.span>
          )}
          <span className={styles.linkLabel}>{l.label}</span>
          <span className={styles.linkArrow} aria-hidden="true">↗</span>
        </a>
      ))}
    </nav>
  )
}

/* ── Giant outlined name, filled in under a cursor spotlight ── */
function SpotlightName({ reduce }) {
  const svgRef = useRef(null)
  const circleRef = useRef(null)

  useEffect(() => {
    const svg = svgRef.current
    const circle = circleRef.current
    if (!svg || !circle || reduce) return
    const target = { x: -300, y: 70, r: 0 }
    const pos = { x: -300, y: 70, r: 0 }
    let frame = 0

    const tick = () => {
      pos.x += (target.x - pos.x) * 0.14
      pos.y += (target.y - pos.y) * 0.14
      pos.r += (target.r - pos.r) * 0.12
      circle.setAttribute('cx', pos.x.toFixed(1))
      circle.setAttribute('cy', pos.y.toFixed(1))
      circle.setAttribute('r', pos.r.toFixed(1))
      const settled =
        Math.abs(target.x - pos.x) < 0.3 && Math.abs(target.y - pos.y) < 0.3 && Math.abs(target.r - pos.r) < 0.3
      frame = settled ? 0 : requestAnimationFrame(tick)
    }
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const onMove = (e) => {
      const r = svg.getBoundingClientRect()
      target.x = ((e.clientX - r.left) / r.width) * 1000
      target.y = ((e.clientY - r.top) / r.height) * 150
      target.r = 150
      kick()
    }
    const onLeave = () => {
      target.r = 0
      kick()
    }
    svg.addEventListener('pointermove', onMove)
    svg.addEventListener('pointerleave', onLeave)
    return () => {
      svg.removeEventListener('pointermove', onMove)
      svg.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(frame)
    }
  }, [reduce])

  return (
    <svg ref={svgRef} className={styles.bigName} viewBox="0 0 1000 150" role="img" aria-label="Kunal Goyal">
      <defs>
        <linearGradient id="nameFill" x1="0" x2="1">
          <stop offset="0" stopColor="#3b82f6" />
          <stop offset="0.55" stopColor="#8ab4ff" />
          <stop offset="1" stopColor="#F9B41B" />
        </linearGradient>
        <radialGradient id="spotSoft">
          <stop offset="0.55" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <mask id="spotMask">
          <circle ref={circleRef} cx="-300" cy="70" r="0" fill="url(#spotSoft)" />
        </mask>
      </defs>
      <text x="0" y="128" textLength="1000" lengthAdjust="spacingAndGlyphs" className={styles.nameOutline}>
        KUNAL GOYAL
      </text>
      <text
        x="0"
        y="128"
        textLength="1000"
        lengthAdjust="spacingAndGlyphs"
        className={styles.nameFill}
        mask={reduce ? undefined : 'url(#spotMask)'}
      >
        KUNAL GOYAL
      </text>
    </svg>
  )
}

/* ── Live clock in India ── */
function LocalTime() {
  const fmt = () =>
    new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      timeZone: 'Asia/Kolkata',
    }).format(new Date())
  const [time, setTime] = useState(fmt)
  useEffect(() => {
    const id = setInterval(() => setTime(fmt()), 15000)
    return () => clearInterval(id)
  }, [])
  return (
    <span className={styles.time}>
      <i className={styles.pulse} aria-hidden="true" />
      {time} in India
    </span>
  )
}

export default function Contact() {
  const reduce = useReducedMotion()
  const year = new Date().getFullYear()

  return (
    <footer className={styles.section} id="contact">
      <motion.div
        className={styles.top}
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
      >
        <div className={styles.left}>
          <motion.span className={styles.kicker} variants={fadeUp}>
            got a project, a role, or just a hello?
          </motion.span>
          <MagneticHeadline reduce={reduce} />
          <motion.div className={styles.actions} variants={fadeUp}>
            <CopyEmail />
            <SelectLinks />
          </motion.div>
        </div>

        <motion.div className={styles.right} variants={fadeUp}>
          <MagneticButton reduce={reduce} />
          <span className={styles.note}>
            <svg width="40" height="26" viewBox="0 0 40 26" fill="none" aria-hidden="true">
              <path d="M37 3C27 4 12 9 6 21m0 0 9-3m-9 3-1-9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            replies within a day
          </span>
        </motion.div>
      </motion.div>

      <SpotlightName reduce={reduce} />

      <div className={styles.bottom}>
        <span>© {year} Kunal Goyal</span>
        <LocalTime />
        <button
          type="button"
          className={styles.toTop}
          onClick={() => window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })}
        >
          Back to top <span aria-hidden="true">↑</span>
        </button>
      </div>
    </footer>
  )
}
