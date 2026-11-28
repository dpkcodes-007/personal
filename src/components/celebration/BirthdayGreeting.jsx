import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import './BirthdayGreeting.css'

/* ================================================================
   AMBIENT FLOATING PETALS
   Deterministic soft petals drifting across the background.
================================================================ */
const GREETING_PETALS = [
  { id: 0, left: '7%',  size: 7,  duration: '13s',   delay: '-2s',  opacity: 0.34, drift: 22 },
  { id: 1, left: '19%', size: 9,  duration: '15.5s', delay: '-6s',  opacity: 0.26, drift: -20 },
  { id: 2, left: '31%', size: 6,  duration: '11.5s', delay: '-4s',  opacity: 0.36, drift: 16 },
  { id: 3, left: '46%', size: 8,  duration: '14.5s', delay: '-8s',  opacity: 0.28, drift: -24 },
  { id: 4, left: '62%', size: 7,  duration: '12.5s', delay: '-1s',  opacity: 0.34, drift: 20 },
  { id: 5, left: '77%', size: 9,  duration: '16s',   delay: '-5s',  opacity: 0.26, drift: -18 },
  { id: 6, left: '90%', size: 6,  duration: '12s',   delay: '-7s',  opacity: 0.35, drift: 15 },
]

function FloatingPetals() {
  return (
    <div className="bg-petals" aria-hidden="true">
      {GREETING_PETALS.map((p) => (
        <div
          key={p.id}
          className="bg-petal"
          style={{
            left:              p.left,
            width:             p.size,
            height:            p.size * 1.55,
            animationDuration: p.duration,
            animationDelay:    p.delay,
            '--petal-opacity': p.opacity,
            '--petal-drift':   `${p.drift}px`,
          }}
        />
      ))}
    </div>
  )
}

/* ================================================================
   BIRTHDAY GREETING
   Step 5 (Part 1): Emotional birthday greeting for Roobasree.

   Props:
     onContinue — transitions to CakeCelebration
================================================================ */
export default function BirthdayGreeting({ onContinue }) {
  const [isLeaving, setIsLeaving] = useState(false)
  const timerRef = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    return () => clearTimeout(timerRef.current)
  }, [])

  const handleContinue = useCallback(() => {
    if (isLeaving) return
    setIsLeaving(true)
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      onContinue?.()
    }, reduced ? 150 : 450)
  }, [isLeaving, onContinue, reduced])

  return (
    <motion.div
      className="bg-root"
      initial={{ opacity: 0 }}
      animate={{ opacity: isLeaving ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="bg-glow" aria-hidden="true" />
      <FloatingPetals />

      <main className="bg-content">
        {/* Decorative Allura script accent */}
        <motion.span
          className="bg-script-accent"
          initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          Turning 21
        </motion.span>

        {/* Main heading */}
        <motion.h1
          className="bg-heading"
          initial={reduced ? { opacity: 1 } : { opacity: 0, y: 16, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.9, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          Happy Birthday,
          <span className="bg-name-highlight">love!</span>
        </motion.h1>

        {/* Delicate decorative rule */}
        <motion.div
          className="bg-rule"
          aria-hidden="true"
          initial={reduced ? { opacity: 1 } : { opacity: 0, scaleX: 0.4 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.8, delay: 0.68, ease: [0.16, 1, 0.3, 1] }}
        />

        {/* Supporting message */}
        <motion.p
          className="bg-message"
          initial={reduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.82, ease: [0.16, 1, 0.3, 1] }}
        >
          Today is all about you turning 21. May your day be filled with happiness,
          beautiful moments and everything your heart wishes for.
        </motion.p>

        {/* CTA Button revealed after entrance */}
        <motion.div
          className="bg-cta-wrap"
          initial={reduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.25, ease: [0.16, 1, 0.3, 1] }}
        >
          <motion.button
            type="button"
            className="bg-cta-btn"
            onClick={handleContinue}
            disabled={isLeaving}
            whileHover={!isLeaving ? { y: -2 } : undefined}
            whileTap={!isLeaving ? { scale: 0.97 } : undefined}
          >
            <span>There&apos;s a little celebration waiting</span>
            <motion.span
              className="bg-cta-arrow"
              aria-hidden="true"
              animate={reduced ? undefined : { x: [0, 4, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ArrowRight size={16} strokeWidth={1.6} />
            </motion.span>
          </motion.button>
        </motion.div>
      </main>
    </motion.div>
  )
}
