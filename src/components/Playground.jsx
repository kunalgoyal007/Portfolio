import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import styles from './Playground.module.css'
import { fadeUp, stagger, viewportOnce } from '../lib/motion'

const P = (name) => `/work/play/${name}.webp`

// One rolling row of identities and print pieces. `logo: true` tiles get a
// light card so marks on transparent/white backgrounds read cleanly.
const ITEMS = [
  { src: P('logo-btcue'), label: 'BT Cue - billiards brand mark', logo: true },
  { src: P('print-fm-standee'), label: 'Family Medicine NYC - review standee' },
  { src: P('logo-mcar'), label: 'Mcar - collision repair monogram', logo: true, dark: true },
  { src: P('logo-por'), label: 'The Point of Reality - podcast logo', logo: true },
  { src: P('print-envy-brochure'), label: 'Aesthetic Envy - four-fold brochure', wide: true },
  { src: P('logo-nytotal'), label: 'New York Total Medical Care - logo', logo: true },
  { src: P('logo-fireserv'), label: 'Fireserv - wordmark', logo: true, dark: true },
  { src: P('print-mason-standee'), label: 'Mason Pizzeria - QR review standee' },
  { src: P('logo-paralegally'), label: 'Paralegally Blonde Group - logo', logo: true },
  { src: P('logo-armarbles'), label: 'AR Marbles - logo', logo: true },
  { src: P('print-gc-standee'), label: 'Green Card Medical NY - review standee' },
  { src: P('logo-firstchoice'), label: 'First Choice Auto Body - logo', logo: true, dark: true },
]

function Row({ items, reverse, onOpen }) {
  // Duplicate the list so the CSS loop is seamless.
  const loop = [...items, ...items]
  return (
    <div className={styles.row}>
      <div className={`${styles.track} ${reverse ? styles.reverse : ''}`}>
        {loop.map((item, i) => {
          const dup = i >= items.length
          return (
            <button
              key={i}
              type="button"
              className={`${styles.tile} ${item.logo ? styles.logo : ''} ${item.dark ? styles.logoDark : ''} ${item.wide ? styles.wide : ''}`}
              onClick={() => onOpen(item)}
              aria-label={`View larger: ${item.label}`}
              tabIndex={dup ? -1 : 0}
              aria-hidden={dup || undefined}
            >
              <img src={item.src} alt="" loading="lazy" draggable="false" />
              <span className={styles.caption}>{item.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function Playground() {
  const [open, setOpen] = useState(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <section className={styles.section} id="logos" aria-labelledby="playground-heading">
      <motion.div
        className={styles.head}
        variants={stagger}
        initial="hidden"
        whileInView="show"
        viewport={viewportOnce}
      >
        <motion.span className={styles.kicker} variants={fadeUp}>
          the visual playground
        </motion.span>
        <motion.h2 id="playground-heading" className={styles.heading} variants={fadeUp}>
          Logos &amp; print
        </motion.h2>
        <motion.p className={styles.sub} variants={fadeUp}>
          Not everything needs a case study. A rolling wall of identities and print
          pieces for healthcare, food, auto and legal brands -
          hover to pause, click to open.
        </motion.p>
      </motion.div>

      <div className={styles.rows}>
        <Row items={ITEMS} onOpen={setOpen} />
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className={styles.lightbox}
            role="dialog"
            aria-modal="true"
            aria-label={open.label}
            onClick={() => setOpen(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.figure
              className={styles.figure}
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.94, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.96, y: 8 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            >
              <img src={open.src} alt={open.label} className={`${open.logo ? styles.lightLogo : ''}`} />
              <figcaption>{open.label}</figcaption>
              <button type="button" className={styles.close} onClick={() => setOpen(null)} autoFocus>
                Close <kbd>Esc</kbd>
              </button>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
