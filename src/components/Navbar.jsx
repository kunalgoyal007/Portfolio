import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import styles from './Navbar.module.css'
import { canvasBus, PEOPLE } from './Multiplayer'

const RESUME = 'https://drive.google.com/file/d/1R5gW7l2pDrZCd3xUPj-3e41wVgF24YYc/view?usp=sharing'

export default function Navbar() {
  const [mode, setMode] = useState(null)
  const [joined, setJoined] = useState([])

  useEffect(() => {
    const offs = [
      canvasBus.on('mode', setMode),
      canvasBus.on('joined', (id) => setJoined((j) => (j.includes(id) ? j : [...j, id]))),
    ]
    return () => offs.forEach((f) => f())
  }, [])

  const people = PEOPLE.filter((p) => joined.includes(p.id))

  return (
    <nav className={styles.navbar}>
      <img src="/images/as1.png" alt="Portfolio 2026" className={styles.left} />

      <div className={styles.right} data-canvas-ui>
        <div className={styles.avatars} aria-label={`${people.length + 1} viewing this file`}>
          <AnimatePresence>
            {people.map((p) => (
              <motion.span
                key={p.id}
                className={styles.avatar}
                style={{ background: p.color }}
                title={p.name}
                initial={{ scale: 0, width: 0, marginRight: 0 }}
                animate={{ scale: 1, width: 26, marginRight: -6 }}
                transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              >
                {p.initial}
              </motion.span>
            ))}
          </AnimatePresence>
          <span className={`${styles.avatar} ${styles.me}`} title="Kunal Goyal">
            K
          </span>
        </div>

        <span className={styles.divider} aria-hidden="true" />

        <button
          type="button"
          className={`${styles.icon} ${mode === 'outline' ? styles.iconOn : ''}`}
          onClick={() => canvasBus.emit('toggle', 'outline')}
          aria-pressed={mode === 'outline'}
          title="Outline view"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3.5" y="3.5" width="17" height="17" rx="2" stroke="currentColor" strokeWidth="1.8" />
            <path d="M3.5 9h17M9 9v11.5" stroke="currentColor" strokeWidth="1.8" />
          </svg>
          <span className={styles.srOnly}>Outline view</span>
        </button>

        <button
          type="button"
          className={`${styles.icon} ${mode === 'comment' ? styles.iconOn : ''}`}
          onClick={() => canvasBus.emit('toggle', 'comment')}
          aria-pressed={mode === 'comment'}
          title="Add a comment"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M12 3.5a8.5 8.5 0 0 1 0 17H3.5V12A8.5 8.5 0 0 1 12 3.5Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </svg>
          <span className={styles.srOnly}>Comment mode</span>
        </button>

        <a href={RESUME} target="_blank" rel="noopener noreferrer" className={styles.resume}>
          Resume
        </a>
      </div>
    </nav>
  )
}
