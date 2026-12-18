import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import styles from './ProjectInspector.module.css'

/*
  Quiet "now viewing" indicator for Selected Work: follows whichever card is in
  the middle of the screen. Counter + project name + a row of ticks (click a
  tick to jump to that project).
*/

const pad = (n) => String(n).padStart(2, '0')

function useActiveCard(ids) {
  const [active, setActive] = useState(ids[0])

  useEffect(() => {
    setActive(ids[0])
    const els = ids
      .map((id) => document.querySelector(`[data-project="${id}"]`))
      .filter(Boolean)
    if (!els.length) return
    // a thin band across the middle of the screen decides the active card
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting)
        if (hit.length) setActive(hit[hit.length - 1].target.dataset.project)
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
    // ids is rebuilt every render; join keeps the effect stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join('|')])

  return active
}

export default function ProjectInspector({ projects }) {
  const ids = projects.map((p) => String(p.id))
  const activeId = useActiveCard(ids)
  const index = Math.max(0, ids.indexOf(String(activeId)))
  const p = projects[index]
  if (!p) return null

  const jump = (id) =>
    document
      .querySelector(`[data-project="${id}"]`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' })

  return (
    <div className={styles.panel}>
      <div className={styles.top}>
        <span className={styles.counter} aria-live="polite">
          <span className={styles.num}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={index}
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: '-100%', opacity: 0 }}
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              >
                {pad(index + 1)}
              </motion.span>
            </AnimatePresence>
          </span>
          <span className={styles.total}>/ {pad(projects.length)}</span>
        </span>

        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={p.id}
            className={styles.title}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
          >
            <span className={styles.kind}>{p.tag}</span>
            {p.short}
          </motion.span>
        </AnimatePresence>
      </div>

      <div className={styles.ticks} role="group" aria-label="Jump to project">
        {projects.map((item, i) => (
          <button
            key={item.id}
            type="button"
            className={`${styles.tick} ${i === index ? styles.tickOn : ''} ${i < index ? styles.tickPast : ''}`}
            onClick={() => jump(item.id)}
            aria-label={`${pad(i + 1)} ${item.short}`}
            aria-current={i === index || undefined}
            title={item.short}
          />
        ))}
      </div>
    </div>
  )
}
