import { useRef, useState } from 'react'
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from 'framer-motion'
import styles from './SelectedWork.module.css'
import { fadeUp, stagger, viewportOnce } from '../lib/motion'
import ProjectInspector from './ProjectInspector'

// `group` drives the filter tabs. Order here is the order shown under "All".
const PROJECTS = [
  {
    id: 'laundry',
    short: 'Laundry Lift',
    sub: 'Showing the price before the pickup.',
    tags: ['Mobile app', 'Pricing', 'Product'],
    group: 'product',
    image: '/work/cover-laundry-thumb.jpg',
    aspect: '1774 / 887',
    title: 'Laundry Lift - Answering “How Much Will It Cost?” Before the First Pickup',
    tag: 'Product Design',
    href: '/case-laundry.html',
  },
  {
    id: 'deens',
    short: "Deen's Hot Chicken",
    sub: 'A street-food brand built from a blank page.',
    tags: ['Logo', 'Mascot', 'Packaging', 'Brand book'],
    group: 'brand',
    image: '/work/cover-deens-thumb.webp',
    // show the whole thumbnail (logo + headline) instead of cropping to 16:7
    aspect: '934 / 618',
    title: "Deen's Hot Chicken - Building a Street-Food Brand from Scratch",
    tag: 'Brand Identity',
    href: '/case-deens.html',
  },
  {
    id: 2,
    short: 'Indian Artistry Store',
    sub: 'An immersive e-commerce experience rooted in craft.',
    tags: ['E-commerce', 'UX', 'Visual design'],
    group: 'product',
    image: '/images/selectedimage2.jpg',
    title: 'An Immersive Ecommerce Experience Inspired by Indian Artistry',
    tag: 'UX Design',
    href: '/selectedwork2.html',
  },
  {
    id: 'web',
    short: '12 Websites',
    sub: 'Homepages for clinics, restaurants and trades.',
    tags: ['Healthcare', 'Food', 'Trades', 'B2B'],
    group: 'web',
    image: '/work/cover-web-thumb.webp',
    aspect: '934 / 618',
    title: '12 Websites for Local Businesses - Clinics, Restaurants & Trades',
    tag: 'Web Design',
    href: '/case-websites.html',
  },
  {
    id: 3,
    short: 'Music Editorial',
    sub: 'An editorial platform for music discovery and stories.',
    tags: ['Editorial', 'UI', 'Music'],
    group: 'product',
    image: '/images/selectedimage3.jpg',
    title: 'Designing an Immersive Editorial Platform for Music Discovery & Storytelling',
    tag: 'UI Design',
    href: '/selectedwork3.html',
  },
  {
    id: 'menus',
    short: 'Menu Systems',
    sub: 'TV menus designed for the 3-second glance.',
    tags: ['TV menus', 'Signage', '3 restaurants'],
    group: 'brand',
    image: '/work/cover-menus-thumb.webp',
    aspect: '934 / 618',
    title: 'Menu Systems & Digital Signage - Designing for the 3-Second Glance',
    tag: 'Menu & Signage',
    href: '/case-menus.html',
  },
  {
    id: 1,
    short: 'Growth Platform',
    sub: 'Where personal development meets organizational innovation.',
    tags: ['Product', 'Platform', 'UX'],
    group: 'product',
    image: '/images/selectedimage1.jpg',
    title: 'Where Personal Development Meets Organizational Innovation',
    tag: 'Product Design',
    href: '/seletecdwork1.html',
  },
]

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'product', label: 'Product / UX' },
  { key: 'brand', label: 'Branding' },
  { key: 'web', label: 'Websites' },
]

const MARQUEE_ITEMS = [
  'Kunal Goyal',
  'UI UX Designer',
  'Product Designer',
  'Brand Identity',
  'Enterprise UX',
  'Web Design',
  'Menu & Signage',
  '0→1 Product Design',
  'Motion Design',
  'Design Systems',
]

function ProjectCard({ project }) {
  const ref = useRef(null)

  // Track this card's progress through the viewport: 0 as it enters from the
  // bottom, 1 once it has settled near the top third of the screen.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'start 0.35'],
  })
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  })

  // Scale stays tied to scroll for the depth effect. The fade/slide-in uses
  // whileInView (IntersectionObserver) so a card shown by a filter click
  // appears straight away instead of waiting for the next scroll.
  const scale = useTransform(progress, [0, 1], [0.94, 1])

  const CardTag = project.href ? motion.a : motion.div
  const linkProps = project.href
    ? { href: project.href, target: '_blank', rel: 'noopener noreferrer' }
    : {}

  return (
    <motion.div
      ref={ref}
      data-project={project.id}
      style={{ scale }}
      layout
      initial={{ opacity: 0, y: 60, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      exit={{ opacity: 0, filter: 'blur(6px)', transition: { duration: 0.2 } }}
    >
      <CardTag
        className={styles.card}
        whileHover={{ y: -6 }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
        {...linkProps}
      >
        <div
          className={styles.imageWrapper}
          style={project.aspect ? { aspectRatio: project.aspect } : undefined}
        >
          <img
            src={project.image}
            alt={project.title}
            className={styles.image}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.style.display = 'none'
              e.currentTarget.parentElement.classList.add(styles.imagePlaceholder)
            }}
          />
        </div>
        <div className={styles.cardBody}>
          <span className={styles.tag}>{project.tag}</span>
          <h3 className={styles.cardTitle}>{project.title}</h3>
        </div>
      </CardTag>
    </motion.div>
  )
}

export default function SelectedWork() {
  const [filter, setFilter] = useState('all')
  const visible = PROJECTS.filter((p) => filter === 'all' || p.group === filter)
  const count = (key) => (key === 'all' ? PROJECTS.length : PROJECTS.filter((p) => p.group === key).length)

  return (
    <section className={styles.section} id="work">
      {/* ── Infinite marquee strip ── */}
      <div className={styles.marqueeWrapper} aria-hidden="true">
        <div className={styles.marqueeTrack}>
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={i} className={styles.marqueeItem}>
              {item}
              <span className={styles.dot}>•</span>
            </span>
          ))}
        </div>
      </div>

      {/* ── Main content ── */}
      <div className={styles.content}>
        {/* LEFT - sticky title col */}
        <motion.div
          className={styles.leftCol}
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={viewportOnce}
        >
          <motion.h2 className={styles.heading} variants={fadeUp}>
            Selected Work
          </motion.h2>
          <motion.p className={styles.description} variants={fadeUp}>
            Asking &ldquo;why does this exist?&rdquo; before &ldquo;how should it
            look?&rdquo; - across products, brands and the websites that carry them.
          </motion.p>

          {/* Filter tabs - styled like a Figma layer selection */}
          <motion.div
            className={styles.filters}
            role="tablist"
            aria-label="Filter projects"
            variants={fadeUp}
          >
            {FILTERS.map((f) => {
              const active = filter === f.key
              return (
                <button
                  key={f.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`${styles.filter} ${active ? styles.filterActive : ''}`}
                  onClick={() => setFilter(f.key)}
                >
                  {active && (
                    <motion.span
                      layoutId="filterSelection"
                      className={styles.filterSelection}
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    >
                      <span className={styles.handleTL} />
                      <span className={styles.handleTR} />
                      <span className={styles.handleBL} />
                      <span className={styles.handleBR} />
                    </motion.span>
                  )}
                  <span className={styles.filterLabel}>{f.label}</span>
                  <span className={styles.filterCount}>{count(f.key)}</span>
                </button>
              )
            })}
          </motion.div>

          <motion.p className={styles.note} variants={fadeUp}>
            ✦ scroll on for a playground of logos &amp; print
          </motion.p>

          <ProjectInspector projects={visible} />
        </motion.div>

        {/* RIGHT - cards */}
        <div className={styles.rightCol}>
          <AnimatePresence initial={false}>
            {visible.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
