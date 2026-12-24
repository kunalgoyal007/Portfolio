import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import styles from './Hero.module.css'
import Navbar from './Navbar'
import { fadeUp, stagger, EASE } from '../lib/motion'

const TYPING_WORDS = ['Designing', 'Branding', 'Building', 'Crafting']

/* The photo behaves like a Figma layer: hover outline, drag with a
   selection box + live X/Y readout, then it springs back into place. */
function PhotoLayer() {
  const [dragging, setDragging] = useState(false)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [hinted, setHinted] = useState(() => !!localStorage.getItem('kg-dragged'))
  // drag on mouse/trackpad only, so a finger on the photo still scrolls the page
  const [canDrag] = useState(() => window.matchMedia('(hover: hover) and (pointer: fine)').matches)

  return (
    <div className={styles.layerWrap}>
      <motion.div
        className={`${styles.layer} ${dragging ? styles.layerDragging : ''}`}
        drag={canDrag}
        dragSnapToOrigin
        dragElastic={0.18}
        dragTransition={{ bounceStiffness: 260, bounceDamping: 16 }}
        whileDrag={{ scale: 1.04, rotate: -2 }}
        onDragStart={() => {
          setDragging(true)
          if (!hinted) {
            setHinted(true)
            localStorage.setItem('kg-dragged', '1')
          }
        }}
        onDrag={(_, info) => setOffset({ x: Math.round(info.offset.x), y: Math.round(info.offset.y) })}
        onDragEnd={() => setDragging(false)}
      >
        <img src="/images/KG.png" alt="Kunal Goyal" className={styles.photo} draggable="false" />
        <span className={styles.layerBox} aria-hidden="true">
          <i className={styles.lhTL} />
          <i className={styles.lhTR} />
          <i className={styles.lhBL} />
          <i className={styles.lhBR} />
          <span className={styles.layerName}>KG.png</span>
          <span className={styles.layerXY}>
            X {offset.x} &nbsp; Y {offset.y}
          </span>
        </span>
      </motion.div>
      {canDrag && !hinted && (
        <motion.span
          className={styles.dragHint}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.6, duration: 0.5 }}
          aria-hidden="true"
        >
          <svg width="38" height="26" viewBox="0 0 38 26" fill="none">
            <path d="M36 22C26 22 12 18 5 5m0 0 0 9m0-9 9 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          go on, drag me
        </motion.span>
      )}
    </div>
  )
}

export default function Hero() {
  const [displayText, setDisplayText] = useState('')
  const [wordIndex, setWordIndex] = useState(0)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const current = TYPING_WORDS[wordIndex]
    const timeout = setTimeout(() => {
      if (!isDeleting) {
        setDisplayText(current.slice(0, displayText.length + 1))
        if (displayText.length + 1 === current.length) {
          setTimeout(() => setIsDeleting(true), 1600)
        }
      } else {
        setDisplayText(current.slice(0, displayText.length - 1))
        if (displayText.length - 1 === 0) {
          setIsDeleting(false)
          setWordIndex((prev) => (prev + 1) % TYPING_WORDS.length)
        }
      }
    }, isDeleting ? 60 : 100)
    return () => clearTimeout(timeout)
  }, [displayText, isDeleting, wordIndex])

  return (
    <section className={styles.hero} id="home">
      <Navbar />
      {/* LEFT - photo */}
      <motion.div
        className={styles.photoCol}
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        <PhotoLayer />
        <p className={styles.name}>Kunal Goyal</p>
      </motion.div>

      {/* RIGHT - text */}
      <motion.div
        className={styles.textCol}
        variants={stagger}
        initial="hidden"
        animate="show"
      >
        <motion.div className={styles.typingBox} variants={fadeUp}>
          <span className={styles.cornerTL} />
          <span className={styles.cornerTR} />
          <span className={styles.cornerBL} />
          <span className={styles.cornerBR} />
          <span className={styles.typingText}>{displayText}</span>
          <span className={styles.cursor}>|</span>
        </motion.div>
        {/* sized by the headline, so the intro below matches its width */}
        <div className={styles.copy}>
        <motion.h1 className={styles.headline} variants={fadeUp}>
          the In-Between
        </motion.h1>
        <motion.p className={styles.sub} variants={fadeUp}>
          Product &amp; brand designer. I build products where structure does the
          heavy lifting, and brands that people remember - from enterprise
          dashboards and AI-led experiences to restaurant identities, menu
          systems and websites for 40+ businesses.
        </motion.p>
        </div>
      </motion.div>
    </section>
  )
}
