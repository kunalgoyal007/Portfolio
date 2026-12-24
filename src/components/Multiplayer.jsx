import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  motion,
  AnimatePresence,
  animate,
  useMotionValue,
  useReducedMotion,
} from 'framer-motion'
import styles from './Multiplayer.module.css'

/*
  "Live Figma file" layer for the whole site:
  - two fake collaborators wander the page and react to the work
  - press "/" for cursor chat (a collaborator replies)
  - comment mode (toolbar 💬): click anywhere to drop a pin
  - outline mode (toolbar layout icon): Figma-style outline view
  The toolbar talks to this layer through window events (see canvasBus).
*/

export const canvasBus = {
  emit: (name, detail) => window.dispatchEvent(new CustomEvent(`kg:${name}`, { detail })),
  on: (name, fn) => {
    const h = (e) => fn(e.detail)
    window.addEventListener(`kg:${name}`, h)
    return () => window.removeEventListener(`kg:${name}`, h)
  },
}

export const PEOPLE = [
  { id: 'rec', name: 'Recruiter', color: '#F24E1E', initial: 'R' },
  { id: 'hm', name: 'Hiring manager', color: '#9747FF', initial: 'H' },
]

// Where collaborators like to hang out, and what they say there.
// Collaborators stay in the hero only.
const SPOTS = [
  { sel: 'h1', say: ['"the In-Between" 👀', 'love this headline'] },
  { sel: '[class*="typingBox"]', say: ['ha, a real selection box', 'is this Figma?'] },
  { sel: '[class*="layerWrap"]', say: ['wait, I can drag this?', 'nice photo', 'moving this layer'] },
  { sel: '[class*="photoCol"] p', say: ['love the handwriting', 'hi Kunal 👋'] },
  { sel: '[class*="textCol"] p', say: ['reading the intro', '40+ businesses 👀'] },
  { sel: '#home [data-canvas-ui]', say: ['grabbing the resume', 'saving this one'] },
]

// The hero is sticky; once the next section covers half the screen we're "out".
const inHero = () => window.scrollY < window.innerHeight * 0.5

const REPLIES = ['haha 😄', '👋 hi!', 'same!', 'agreed', '🙌', 'love that']

const pick = (a) => a[Math.floor(Math.random() * a.length)]
const rand = (min, max) => min + Math.random() * (max - min)

function useFinePointer() {
  const [fine, setFine] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const set = () => setFine(mq.matches)
    set()
    mq.addEventListener('change', set)
    return () => mq.removeEventListener('change', set)
  }, [])
  return fine
}

function Arrow({ color }) {
  return (
    <svg className={styles.arrow} width="22" height="24" viewBox="0 0 22 24" aria-hidden="true">
      <path d="M3 2.5 19 10l-7.2 2.2L8.6 19.6Z" fill={color} stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}

/* ── One wandering collaborator ── */
function Collaborator({ person, delay, replyRef }) {
  const x = useMotionValue(-80)
  const y = useMotionValue(-80)
  const [msg, setMsg] = useState(null)
  const [here, setHere] = useState(false)

  useEffect(() => {
    let alive = true
    let timer
    let msgTimer
    const controls = []

    const say = (text, ms = 2600) => {
      setMsg(text)
      clearTimeout(msgTimer)
      msgTimer = setTimeout(() => alive && setMsg(null), ms)
    }
    replyRef.current[person.id] = say

    const step = () => {
      if (!alive) return
      if (document.hidden || !inHero()) {
        timer = setTimeout(step, 800)
        return
      }
      const vw = window.innerWidth
      const vh = window.innerHeight
      // visible candidates only
      const visible = []
      for (const s of SPOTS) {
        for (const el of document.querySelectorAll(s.sel)) {
          const r = el.getBoundingClientRect()
          if (r.width > 20 && r.bottom > 80 && r.top < vh - 60 && r.right > 0 && r.left < vw) {
            visible.push({ r, s })
          }
        }
      }
      let tx
      let ty
      let spot = null
      if (visible.length && Math.random() < 0.85) {
        const v = pick(visible)
        spot = v.s
        tx = rand(v.r.left + v.r.width * 0.2, v.r.left + v.r.width * 0.8)
        ty = rand(Math.max(v.r.top, 90) + 10, Math.min(v.r.bottom, vh - 70) - 10)
      } else {
        tx = rand(vw * 0.1, vw * 0.9)
        ty = rand(vh * 0.2, vh * 0.85)
      }
      const dur = rand(1.1, 2)
      controls.push(animate(x, tx, { duration: dur, ease: [0.45, 0, 0.2, 1] }))
      controls.push(animate(y, ty, { duration: dur, ease: [0.45, 0, 0.2, 1] }))
      if (spot && Math.random() < 0.45) {
        setTimeout(() => alive && say(pick(spot.say)), dur * 1000 * 0.8)
      }
      timer = setTimeout(step, dur * 1000 + rand(1600, 3800))
    }

    const start = setTimeout(() => {
      if (!alive) return
      // enter from a screen edge
      x.set(person.id === 'rec' ? window.innerWidth + 40 : -40)
      y.set(rand(window.innerHeight * 0.3, window.innerHeight * 0.7))
      setHere(true)
      canvasBus.emit('joined', person.id)
      step()
    }, delay)

    return () => {
      alive = false
      clearTimeout(start)
      clearTimeout(timer)
      clearTimeout(msgTimer)
      controls.forEach((c) => c.stop())
      delete replyRef.current[person.id]
    }
  }, [person, delay, replyRef, x, y])

  if (!here) return null
  return (
    <motion.div className={styles.cursor} style={{ x, y }} aria-hidden="true">
      <Arrow color={person.color} />
      <span className={styles.tag} style={{ background: person.color }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={msg || 'name'}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className={msg ? styles.tagMsg : undefined}
          >
            {msg || person.name}
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.div>
  )
}

/* ── Your own cursor chat ("/") ── */
function CursorChat({ onSend }) {
  const x = useMotionValue(-200)
  const y = useMotionValue(-200)
  const [state, setState] = useState('closed') // closed | typing | sent
  const [text, setText] = useState('')
  const [sent, setSent] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    const move = (e) => {
      x.set(e.clientX)
      y.set(e.clientY)
    }
    const key = (e) => {
      const t = e.target
      const typing = t instanceof HTMLElement && (t.isContentEditable || /INPUT|TEXTAREA|SELECT/.test(t.tagName))
      if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault()
        setText('')
        setState('typing')
        canvasBus.emit('used-chat')
      }
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('keydown', key)
    }
  }, [x, y])

  useEffect(() => {
    if (state === 'typing') inputRef.current?.focus()
    if (state === 'sent') {
      const t = setTimeout(() => setState('closed'), 3200)
      return () => clearTimeout(t)
    }
  }, [state])

  const submit = (e) => {
    e.preventDefault()
    const v = text.trim()
    if (!v) return setState('closed')
    setSent(v)
    setState('sent')
    onSend(v)
  }

  return (
    <motion.div className={styles.chat} style={{ x, y }} data-canvas-ui>
      <AnimatePresence>
        {state !== 'closed' && (
          <motion.div
            className={styles.chatBubble}
            initial={{ opacity: 0, scale: 0.6, x: 0, y: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8, y: -10 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          >
            {state === 'typing' ? (
              <form onSubmit={submit}>
                <input
                  ref={inputRef}
                  value={text}
                  maxLength={60}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Escape' && setState('closed')}
                  onBlur={() => !text && setState('closed')}
                  placeholder="Say something"
                  aria-label="Cursor chat message"
                  style={{ width: `${Math.max(12, text.length + 2)}ch` }}
                />
              </form>
            ) : (
              <span>{sent}</span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

/* ── Comment pins ── */
const STORE = 'kg-comments'
function loadComments() {
  try {
    return JSON.parse(localStorage.getItem(STORE)) || []
  } catch {
    return []
  }
}

function Comments({ active, setActive }) {
  const [items, setItems] = useState(loadComments)
  const [draft, setDraft] = useState(null) // {x,y,text}
  const [open, setOpen] = useState(null)

  useEffect(() => {
    localStorage.setItem(STORE, JSON.stringify(items.slice(-20)))
  }, [items])

  // place a pin on click while in comment mode
  useEffect(() => {
    if (!active) return
    document.documentElement.classList.add('kg-commenting')
    const onClick = (e) => {
      if (e.target.closest('[data-canvas-ui]')) return
      e.preventDefault()
      e.stopPropagation()
      setDraft({ x: e.pageX, y: e.pageY, text: '' })
    }
    const onKey = (e) => e.key === 'Escape' && (draft ? setDraft(null) : setActive(false))
    window.addEventListener('click', onClick, true)
    window.addEventListener('keydown', onKey)
    return () => {
      document.documentElement.classList.remove('kg-commenting')
      window.removeEventListener('click', onClick, true)
      window.removeEventListener('keydown', onKey)
    }
  }, [active, draft, setActive])

  const post = (e) => {
    e.preventDefault()
    if (!draft.text.trim()) return setDraft(null)
    const c = { id: Date.now(), x: draft.x, y: draft.y, text: draft.text.trim() }
    setItems((s) => [...s, c])
    setOpen(c.id)
    setDraft(null)
  }

  return createPortal(
    <div className={styles.pins} data-canvas-ui>
      {items.map((c) => (
        <div
          key={c.id}
          className={`${styles.pinWrap} ${c.x > document.documentElement.clientWidth - 300 ? styles.flip : ''}`}
          style={{ left: c.x, top: c.y }}
          onMouseEnter={() => setOpen(c.id)}
          onMouseLeave={() => setOpen(null)}
        >
          <motion.button
            type="button"
            className={styles.pin}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 22 }}
            onClick={() => setOpen(open === c.id ? null : c.id)}
            aria-label={`Comment: ${c.text}`}
          >
            Y
          </motion.button>
          <AnimatePresence>
            {open === c.id && (
              <motion.div
                className={styles.pinCard}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
              >
                <b>You</b>
                <p>{c.text}</p>
                <button
                  type="button"
                  className={styles.pinDelete}
                  onClick={() => setItems((s) => s.filter((i) => i.id !== c.id))}
                >
                  Resolve
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}

      {draft && (
        <div
          className={`${styles.pinWrap} ${draft.x > document.documentElement.clientWidth - 300 ? styles.flip : ''}`}
          style={{ left: draft.x, top: draft.y }}
        >
          <span className={`${styles.pin} ${styles.pinDraft}`}>Y</span>
          <form className={styles.composer} onSubmit={post}>
            <input
              autoFocus
              value={draft.text}
              maxLength={140}
              onChange={(e) => setDraft({ ...draft, text: e.target.value })}
              placeholder="Add a comment"
              aria-label="Comment text"
            />
            <button type="submit" aria-label="Post comment">↑</button>
          </form>
        </div>
      )}
    </div>,
    document.body,
  )
}

/* ── Top banner for comment / outline modes ── */
function ModeBanner({ mode, onDone }) {
  return (
    <AnimatePresence>
      {mode && (
        <motion.div
          className={styles.banner}
          data-canvas-ui
          initial={{ opacity: 0, y: 20, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: 20, x: '-50%' }}
          role="status"
        >
          {mode === 'comment' ? 'Comment mode - click anywhere to leave a note' : 'Outline view - every layer, no paint'}
          <button type="button" onClick={onDone}>
            Done <kbd>Esc</kbd>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ── First-visit hint ── */
function Hint({ show, onClose }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className={styles.hint}
          data-canvas-ui
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 26 }}
        >
          <span>
            This portfolio is a live file. Press <kbd>/</kbd> to chat, or click{' '}
            <b>💬</b> in the dock to leave a comment.
          </span>
          <button type="button" onClick={onClose} aria-label="Dismiss tip">
            ×
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default function Multiplayer() {
  const fine = useFinePointer()
  const reduce = useReducedMotion()
  const [mode, setMode] = useState(null) // 'comment' | 'outline' | null
  const [hint, setHint] = useState(false)
  const replyRef = useRef({})

  // toolbar → canvas
  useEffect(() => {
    const offs = [
      canvasBus.on('toggle', (m) => setMode((cur) => (cur === m ? null : m))),
      canvasBus.on('used-chat', () => dismissHint()),
    ]
    return () => offs.forEach((f) => f())
  }, [])

  // tell the toolbar which mode is on
  useEffect(() => {
    canvasBus.emit('mode', mode)
    document.documentElement.classList.toggle('kg-outline', mode === 'outline')
    if (mode) dismissHint()
    if (mode !== 'outline') return
    const onKey = (e) => e.key === 'Escape' && setMode(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mode])

  useEffect(() => {
    if (!fine || localStorage.getItem('kg-hint')) return
    const t = setTimeout(() => setHint(true), 5000)
    return () => clearTimeout(t)
  }, [fine])

  const dismissHint = useCallback(() => {
    setHint(false)
    localStorage.setItem('kg-hint', '1')
  }, [])

  const onSend = useCallback((text) => {
    const ids = Object.keys(replyRef.current)
    if (!ids.length) return
    const who = pick(ids)
    const reply = /hi|hello|hey|👋/i.test(text) ? '👋 hey!' : pick(REPLIES)
    setTimeout(() => replyRef.current[who]?.(reply, 2800), 1100)
  }, [])

  const showCursors = fine && !reduce

  // fade the collaborators out once the visitor scrolls past the hero
  const [heroVisible, setHeroVisible] = useState(true)
  useEffect(() => {
    const check = () => setHeroVisible(inHero())
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [])

  return (
    <>
      {showCursors && (
        <div className={`${styles.layer} ${heroVisible ? '' : styles.layerAway}`} data-canvas-ui>
          {PEOPLE.map((p, i) => (
            <Collaborator key={p.id} person={p} delay={2500 + i * 2200} replyRef={replyRef} />
          ))}
        </div>
      )}
      {fine && <CursorChat onSend={onSend} />}
      <Comments active={mode === 'comment'} setActive={(v) => setMode(v ? 'comment' : null)} />
      <ModeBanner mode={mode} onDone={() => setMode(null)} />
      <Hint show={hint && !mode} onClose={dismissHint} />
    </>
  )
}
