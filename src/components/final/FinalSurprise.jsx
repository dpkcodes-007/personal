import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { RotateCcw } from 'lucide-react'
import { FINAL_MESSAGE } from '../../data/finalMessage'
import SunriseBeachCanvas from './SunriseBeachCanvas'
import './FinalSurprise.css'

/* ================================================================
   MINIMAL FOREGROUND PETALS
   Only a few delicate petals drifting across the edges without
   obscuring the ocean horizon or birthday message.
================================================================ */
const FOREGROUND_PETALS = [
  { id: 'fp0', left: '7%',  size: 7, duration: '15s', delay: '-2s', opacity: 0.45, drift: 26, mobile: true },
  { id: 'fp1', left: '91%', size: 6, duration: '16s', delay: '-7s', opacity: 0.42, drift: -22, mobile: true },
  { id: 'fp2', left: '16%', size: 8, duration: '18s', delay: '-5s', opacity: 0.35, drift: 18, mobile: false },
  { id: 'fp3', left: '83%', size: 7, duration: '17s', delay: '-9s', opacity: 0.35, drift: -18, mobile: false },
]

function MinimalPetals() {
  return (
    <div className="fs-decor" aria-hidden="true">
      {FOREGROUND_PETALS.map((p) => (
        <div
          key={p.id}
          className={`fs-petal${p.mobile ? '' : ' fs-petal--desktop-only'}`}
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
   FINAL SURPRISE
   Step 8: Photorealistic 3D WebGL sunrise beach ending + replay.

   Props:
     onReplay — resets experience back to BlossomLanding
================================================================ */
export default function FinalSurprise({ onReplay }) {
  const [isLeaving, setIsLeaving] = useState(false)

  const replayTimerRef = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    return () => {
      clearTimeout(replayTimerRef.current)
    }
  }, [])

  const handleReplay = useCallback(() => {
    if (isLeaving) return
    setIsLeaving(true)
    clearTimeout(replayTimerRef.current)
    replayTimerRef.current = setTimeout(() => {
      onReplay?.()
    }, reduced ? 150 : 550)
  }, [isLeaving, onReplay, reduced])

  return (
    <motion.div
      className="fs-root"
      initial={{ opacity: 0 }}
      animate={{ opacity: isLeaving ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* 3D WebGL Sunrise Beach */}
      <SunriseBeachCanvas reducedMotion={reduced} />

      {/* Subtle atmospheric lens vignette for natural depth & text legibility */}
      <div className="fs-lens-vignette" aria-hidden="true" />

      {/* Minimal foreground petals */}
      <MinimalPetals />

      {/* Top Bar: Subtle Return to Beginning */}
      <motion.div
        className="fs-top-bar"
        initial={reduced ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 1.4 }}
      >
        <button
          type="button"
          className="fs-top-btn"
          onClick={handleReplay}
          disabled={isLeaving}
          aria-label="Return to beginning"
        >
          <RotateCcw size={15} strokeWidth={1.6} />
        </button>
      </motion.div>

      <main className="fs-content">
        {/* Opening lines */}
        <motion.p
          className="fs-lead-in"
          initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          {FINAL_MESSAGE.leadIn}
        </motion.p>

        <motion.p
          className="fs-sub-lead"
          initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.75, ease: [0.16, 1, 0.3, 1] }}
        >
          {FINAL_MESSAGE.subLead}
        </motion.p>

        {/* Prominent Name + Allura Accent */}
        <motion.div
          className="fs-name-block"
          initial={reduced ? { opacity: 1 } : { opacity: 0, y: 16, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1.0, delay: 1.05, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="fs-script-accent">{FINAL_MESSAGE.scriptAccent}</span>
          {FINAL_MESSAGE.name && <h1 className="fs-name">{FINAL_MESSAGE.name}</h1>}
        </motion.div>

        {/* Final Birthday Message */}
        <motion.div
          className="fs-message-card"
          initial={reduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 1.35, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2 className="fs-headline">{FINAL_MESSAGE.headline}</h2>
          <p className="fs-body">{FINAL_MESSAGE.body}</p>
        </motion.div>

        {/* Replay Interaction */}
        <motion.footer
          className="fs-footer"
          initial={reduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 1.65, ease: [0.16, 1, 0.3, 1] }}
        >
          <p className="fs-replay-prompt">{FINAL_MESSAGE.replayPrompt}</p>
          <motion.button
            type="button"
            className="fs-replay-btn"
            onClick={handleReplay}
            disabled={isLeaving}
            whileHover={!isLeaving ? { y: -2 } : undefined}
            whileTap={!isLeaving ? { scale: 0.97 } : undefined}
          >
            <RotateCcw size={15} strokeWidth={1.6} />
            <span>{FINAL_MESSAGE.replayButton}</span>
          </motion.button>
        </motion.footer>
      </main>
    </motion.div>
  )
}
