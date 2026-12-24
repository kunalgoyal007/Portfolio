import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import styles from './Navbar.module.css'
import { canvasBus, PEOPLE } from './Multiplayer'

const RESUME = '/Kunal_Goyal_Resume.pdf'

export default function Navbar() {
  const [joined, setJoined] = useState([])

  useEffect(() => {
    const offs = [
      canvasBus.on('joined', (id) => setJoined((j) => (j.includes(id) ? j : [...j, id]))),
    ]
    return () => offs.forEach((f) => f())
  }, [])

  const people = PEOPLE.filter((p) => joined.includes(p.id))

  return (
    <div className={styles.navbar}>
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

        <a href={RESUME} target="_blank" rel="noopener noreferrer" className={styles.resume}>
          Resume
        </a>
      </div>
    </div>
  )
}
