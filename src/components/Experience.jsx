import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import styles from './Experience.module.css'
import { fadeUp, stagger, viewportOnce, EASE } from '../lib/motion'

/*
  Experience as a career moodboard: each role is a taped paper card pinned
  along a hand-drawn route, oldest bottom-left to newest top-right. On desktop
  the cards can be dragged around the board; "Tidy up" puts them back.
*/

// Oldest first. Months 1-12; `end: null` means present.
// x/y: where the card sits on the board (percent of board width / height).
const JOBS = [
  {
    company: 'Progshee Technology',
    role: 'UI/UX Designer Intern',
    start: [2023, 8],
    end: [2023, 12],
    paper: '#f3ede2',
    tilt: -4,
    x: 1,
    y: 50,
  },
  {
    company: 'FutureMBBS',
    role: 'UI/UX Designer Intern',
    start: [2024, 3],
    end: [2024, 5],
    paper: '#cfe3ff',
    tilt: 3,
    x: 20.5,
    y: 16,
  },
  {
    company: 'AV Technosys',
    place: 'Jaipur',
    role: 'UI/UX Designer',
    start: [2024, 8],
    end: [2025, 5],
    paper: '#f9d2d9',
    tilt: -2,
    x: 40,
    y: 48,
  },
  {
    company: 'Coreshield Technologies',
    place: 'New Delhi',
    role: 'UI/UX Designer',
    start: [2025, 5],
    end: [2026, 5],
    paper: '#d4efd6',
    tilt: 2.5,
    x: 59.5,
    y: 12,
  },
  {
    company: 'Soft System Solution',
    place: 'Chandigarh',
    role: 'UI/UX Designer',
    start: [2026, 6],
    end: null,
    paper: '#f7d774',
    tilt: -3,
    x: 79,
    y: 40,
  },
]

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const today = new Date()
const NOW = [today.getFullYear(), today.getMonth() + 1]
const idx = ([y, m]) => y * 12 + (m - 1)
const endOf = (j) => j.end || NOW
const months = (j) => idx(endOf(j)) - idx(j.start) + 1
const fmt = ([y, m]) => `${MON[m - 1]} ${y}`
const fmtDur = (n) => {
  const y = Math.floor(n / 12)
  const m = n % 12
  return [y && `${y} yr${y > 1 ? 's' : ''}`, m && `${m} mo${m > 1 ? 's' : ''}`].filter(Boolean).join(' ')
}

// total, counting overlapping months once; rounded down to the half year
const worked = new Set()
JOBS.forEach((j) => {
  for (let i = idx(j.start); i <= idx(endOf(j)); i++) worked.add(i)
})
const TOTAL = Math.floor((worked.size / 12) * 2) / 2

// hand-drawn route through the card centres (board coords 0-1000 x 0-600)
const CARD_W = 18 // % of board width, matches CSS
const pts = JOBS.map((j) => [(j.x + CARD_W / 2) * 10, j.y * 6 + 110])
const ROUTE = pts.reduce((d, [x, y], i) => {
  if (i === 0) return `M${x},${y}`
  const [px, py] = pts[i - 1]
  const mx = (px + x) / 2
  return `${d} C${mx},${py + 120} ${mx},${y - 120} ${x},${y}`
}, '')

function Card({ job, i, boardRef, canDrag, onMoved }) {
  const current = !job.end
  return (
    <motion.article
      className={`${styles.card} ${current ? styles.cardNow : ''}`}
      style={{ left: `${job.x}%`, top: `${job.y}%`, background: job.paper, rotate: job.tilt }}
      initial={{ opacity: 0, y: -40, scale: 1.08, rotate: job.tilt * 3 }}
      whileInView={{ opacity: 1, y: 0, scale: 1, rotate: job.tilt }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.25 + i * 0.14 }}
      drag={canDrag}
      dragConstraints={boardRef}
      dragElastic={0.08}
      dragMomentum={false}
      whileHover={canDrag ? { rotate: 0, scale: 1.03, zIndex: 5 } : undefined}
      whileDrag={{ rotate: 0, scale: 1.06, zIndex: 10, boxShadow: '0 30px 60px rgba(0,0,0,0.5)' }}
      onDragEnd={onMoved}
    >
      <span className={styles.tape} aria-hidden="true" />

      <div className={styles.cardTop}>
        <span className={styles.years}>
          {job.start[0]}
          {endOf(job)[0] !== job.start[0] ? `–${String(endOf(job)[0]).slice(2)}` : ''}
        </span>
        <span className={styles.chapter}>ch. {i + 1}</span>
      </div>

      <h3 className={styles.company}>{job.company}</h3>
      {job.place && <span className={styles.place}>{job.place}</span>}
      <p className={styles.role}>{job.role}</p>

      <div className={styles.cardFoot}>
        <span>
          {fmt(job.start)} – {job.end ? fmt(job.end) : 'Present'}
        </span>
        <span className={styles.dur}>{fmtDur(months(job))}</span>
      </div>

      {current && (
        <span className={styles.stamp} aria-label="Current role">
          here
          <br />
          now
        </span>
      )}
    </motion.article>
  )
}

export default function Experience() {
  const boardRef = useRef(null)
  const reduce = useReducedMotion()
  const [canDrag, setCanDrag] = useState(false)
  const [moved, setMoved] = useState(false)
  const [layoutKey, setLayoutKey] = useState(0)

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1101px)')
    const set = () => setCanDrag(mq.matches)
    set()
    mq.addEventListener('change', set)
    return () => mq.removeEventListener('change', set)
  }, [])

  const tidy = () => {
    setMoved(false)
    setLayoutKey((k) => k + 1)
  }

  return (
    <section className={styles.section} id="experience" aria-labelledby="experience-heading">
      <motion.div
        className={styles.head}
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
      >
        <motion.h2 id="experience-heading" className={styles.heading} variants={fadeUp}>
          Experience
        </motion.h2>
        <motion.p className={styles.scribble} variants={fadeUp}>
          <svg width="46" height="30" viewBox="0 0 46 30" fill="none" aria-hidden="true">
            <path d="M3 4c10 1 26 6 37 20m0 0-1-9m1 9-9-2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          {TOTAL}+ years, {JOBS.length} teams &amp; a lot of Figma files
        </motion.p>
      </motion.div>

      <div className={styles.board} ref={boardRef}>
        {/* the route */}
        <svg className={styles.route} viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">
          <motion.path
            d={ROUTE}
            fill="none"
            stroke="#4a4a4a"
            strokeWidth="2"
            strokeDasharray="2 10"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            initial={{ pathLength: reduce ? 1 : 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 1.8, ease: EASE }}
          />
        </svg>
        <span className={styles.startNote} aria-hidden="true">
          where it started ↓
        </span>

        <ol className={styles.cards} key={layoutKey}>
          {JOBS.map((job, i) => (
            <li key={job.company} style={{ "--o": JOBS.length - i }}>
              <Card job={job} i={i} boardRef={boardRef} canDrag={canDrag} onMoved={() => setMoved(true)} />
            </li>
          ))}
        </ol>

        {canDrag && (
          <div className={styles.boardBar}>
            <span className={styles.dragHint}>psst - the cards are movable</span>
            {moved && (
              <motion.button
                type="button"
                className={styles.tidy}
                onClick={tidy}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" stroke="currentColor" strokeWidth="2" />
                </svg>
                Tidy up
              </motion.button>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
