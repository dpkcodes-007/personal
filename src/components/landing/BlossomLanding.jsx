import { useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import './BlossomLanding.css'

/* ================================================================
   BLOSSOM SVG
   A delicate 5-petal flower built entirely with SVG.
   Natural organic shape, soft gradient petals, warm golden centre.
================================================================ */
function BlossomSVG() {
  const petalAngles = [0, 72, 144, 216, 288]

  return (
    <svg
      viewBox="-80 -80 160 160"
      width="150"
      height="150"
      className="bl-svg"
      aria-hidden="true"
      style={{ overflow: 'visible' }}
    >
      <defs>
        {/*
          Petal gradient — radiates outward from the flower centre.
          Using userSpaceOnUse so it works consistently for all
          rotated petals without per-petal gradient definitions.
        */}
        <radialGradient
          id="bl-petal-grad"
          cx="0" cy="0" r="70"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%"   stopColor="#BE7A8F" />
          <stop offset="28%"  stopColor="#D994A0" />
          <stop offset="62%"  stopColor="#EDB8C6" />
          <stop offset="100%" stopColor="#FAE6EB" stopOpacity="0.78" />
        </radialGradient>

        {/* Specular sheen on each petal — gives depth */}
        <radialGradient id="bl-sheen" cx="30%" cy="22%" r="52%">
          <stop offset="0%"   stopColor="#FFFFFF" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>

        {/* Warm golden centre */}
        <radialGradient id="bl-centre-grad" cx="38%" cy="30%" r="62%">
          <stop offset="0%"   stopColor="#FAE5B2" />
          <stop offset="45%"  stopColor="#EBB878" />
          <stop offset="100%" stopColor="#D4906A" />
        </radialGradient>

        {/* Warm ambient halo behind centre */}
        <radialGradient id="bl-centre-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="#F9C460" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#F9C460" stopOpacity="0" />
        </radialGradient>

        {/*
          Drop shadow filter for the whole flower.
          A rose-tinted shadow gives it warmth.
        */}
        <filter id="bl-shadow" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow
            dx="0" dy="5"
            stdDeviation="10"
            floodColor="#A65F70"
            floodOpacity="0.22"
          />
        </filter>

        {/* Soft glow on centre circle */}
        <filter id="bl-centre-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ── Flower group with unified drop shadow ── */}
      <g filter="url(#bl-shadow)">

        {/* Five petals — rotated 72° apart */}
        {petalAngles.map((angle) => (
          <g key={angle} transform={`rotate(${angle})`}>
            {/* Base petal — gradient fill */}
            <path
              d="M 0 0 C 22 -22, 24 -50, 0 -68 C -24 -50, -22 -22, 0 0"
              fill="url(#bl-petal-grad)"
            />
            {/* Sheen overlay — catches light on upper-left */}
            <path
              d="M 0 0 C 22 -22, 24 -50, 0 -68 C -24 -50, -22 -22, 0 0"
              fill="url(#bl-sheen)"
            />
          </g>
        ))}

        {/* Centre ambient halo */}
        <circle cx="0" cy="0" r="20" fill="url(#bl-centre-halo)" />

        {/* Centre disc */}
        <circle
          cx="0" cy="0" r="13"
          fill="url(#bl-centre-grad)"
          filter="url(#bl-centre-glow)"
        />

        {/* Stamen dots — 6 small dots in a ring */}
        {[0, 60, 120, 180, 240, 300].map((a, i) => {
          const rad = (a * Math.PI) / 180
          return (
            <circle
              key={i}
              cx={Math.cos(rad) * 7}
              cy={Math.sin(rad) * 7}
              r="1.8"
              fill="#B87040"
              opacity="0.88"
            />
          )
        })}

        {/* Centre highlight — makes it feel three-dimensional */}
        <circle cx="-3.5" cy="-3.5" r="3.5" fill="white" opacity="0.28" />
      </g>
    </svg>
  )
}

/* ================================================================
   FLOATING PETAL
   A tiny petal fragment that drifts across the screen on tap.
   Shaped with border-radius to give an organic leaf feel.
================================================================ */
function FloatingPetal({ id, originX, originY, angle, distance, delay, size, color }) {
  const rad   = (angle * Math.PI) / 180
  // Natural trajectory: radial direction + slight downward gravity bias
  const driftX = Math.cos(rad) * distance + (Math.random() - 0.5) * 70
  const driftY = Math.sin(rad) * distance + 50 + Math.random() * 110

  return (
    <motion.div
      className="bl-fp"
      style={{
        left:            originX,
        top:             originY,
        width:           size,
        height:          size * 1.55,
        backgroundColor: color,
        rotate:          angle,
      }}
      initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
      animate={{
        opacity: [0, 1, 0.75, 0],
        scale:   [0, 1, 0.9, 0.65],
        x:       driftX,
        y:       driftY,
        rotate:  angle + 240 + (Math.random() - 0.5) * 160,
      }}
      transition={{
        duration: 1.6 + Math.random() * 0.9,
        delay,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
    />
  )
}

/* ================================================================
   BLOSSOM LANDING
   The very first screen. A luxury romantic invitation.

   Props:
     onContinue — called after the full reveal animation completes.
================================================================ */
export default function BlossomLanding({ onContinue }) {
  // 'idle' → 'blooming' → 'revealing'
  const [phase,  setPhase]  = useState('idle')
  const [petals, setPetals] = useState([])
  const [origin, setOrigin] = useState({ x: 0, y: 0 })

  const flowerRef  = useRef(null)
  const reduced    = useReducedMotion()

  /* ── Handle tap / click on the blossom ── */
  const handleTap = useCallback(() => {
    if (phase !== 'idle') return

    // ① Pin the flower's viewport centre for reveal positioning
    const rect = flowerRef.current?.getBoundingClientRect()
    const cx   = rect ? rect.left + rect.width  / 2 : window.innerWidth  / 2
    const cy   = rect ? rect.top  + rect.height / 2 : window.innerHeight * 0.44
    setOrigin({ x: cx, y: cy })

    // ② Begin bloom phase
    setPhase('blooming')

    // ③ Spawn floating petals (skipped for reduced-motion users)
    if (!reduced) {
      const palette = ['#F5C4CF', '#EAB8C5', '#F0CBCB', '#E8B0C0', '#F7D4D9']
      const count   = 22

      setPetals(
        Array.from({ length: count }, (_, i) => ({
          id:      i,
          originX: cx,
          originY: cy,
          angle:   (i / count) * 360 + (Math.random() - 0.5) * 18,
          distance: 90 + Math.random() * 190,
          delay:   0.04 + Math.random() * 0.22,
          size:    7 + Math.random() * 11,
          color:   palette[Math.floor(Math.random() * palette.length)],
        }))
      )
    }

    // ④ Transition to reveal (full-screen blossom-out)
    setTimeout(() => setPhase('revealing'), reduced ? 80 : 580)

    // ⑤ Hand off to the next screen
    setTimeout(() => onContinue?.(), reduced ? 280 : 1600)
  }, [phase, onContinue, reduced])

  /* ── Shared easing ── */
  const spring = { type: 'spring', stiffness: 260, damping: 18 }

  return (
    <motion.div
      className="bl-root"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.65 }}
    >
      {/* ── Ambient background glow ── */}
      <motion.div
        className="bl-bg-glow"
        initial={{ opacity: 0, scale: 0.55 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.4, delay: 0.2, ease: 'easeOut' }}
      />

      {/* ── Floating petals (spawned on tap) ── */}
      <AnimatePresence>
        {petals.map(p => (
          <FloatingPetal key={p.id} {...p} />
        ))}
      </AnimatePresence>

      {/* ── Full-screen reveal overlay ── */}
      <AnimatePresence>
        {phase === 'revealing' && (
          <motion.div
            className="bl-reveal"
            style={{
              left:       `${origin.x}px`,
              top:        `${origin.y}px`,
              marginLeft: -50,
              marginTop:  -50,
            }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 28,  opacity: 1 }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          />
        )}
      </AnimatePresence>

      {/* ── Main stage ── */}
      <div className="bl-stage">

        {/* Ambient halo ring behind flower */}
        <motion.div
          className="bl-glow-ring"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{
            opacity: phase === 'idle' ? 1 : 0,
            scale:   1,
          }}
          transition={{ duration: 1.3, delay: 0.75, ease: 'easeOut' }}
        />

        {/* Ripple pulse — appears a few seconds after load */}
        <motion.div
          className="bl-pulse"
          animate={
            phase === 'idle'
              ? { scale: [1, 1.55, 1], opacity: [0.3, 0, 0.3] }
              : { opacity: 0 }
          }
          transition={
            phase === 'idle'
              ? { duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 2.5 }
              : { duration: 0.2 }
          }
        />

        {/*
          Float wrapper — CSS handles the continuous gentle float.
          Motion handles the entrance + bloom fade-out.
        */}
        <motion.div
          className={`bl-float-wrap${phase !== 'idle' ? ' bl-float-wrap--stopped' : ''}`}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={
            phase === 'blooming' || phase === 'revealing'
              ? { opacity: 0, scale: 1.65 }
              : { opacity: 1, scale: 1 }
          }
          transition={
            phase === 'blooming' || phase === 'revealing'
              ? { duration: 0.6, ease: 'easeOut' }
              : { duration: 1.0, delay: 0.5, ease: [0.16, 1, 0.3, 1] }
          }
        >
          <motion.button
            ref={flowerRef}
            className="bl-btn"
            onClick={handleTap}
            whileTap={phase === 'idle' && !reduced ? { scale: 0.88, rotate: 6 } : {}}
            transition={spring}
            aria-label="Touch the blossom to begin your birthday surprise"
            style={{ pointerEvents: phase !== 'idle' ? 'none' : 'auto' }}
          >
            <BlossomSVG />
          </motion.button>
        </motion.div>

        {/* "Touch the blossom" instruction */}
        <motion.p
          className="bl-hint"
          initial={{ opacity: 0, y: 14 }}
          animate={
            phase === 'idle'
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: -10 }
          }
          transition={
            phase === 'idle'
              ? { duration: 0.75, delay: 1.6, ease: 'easeOut' }
              : { duration: 0.28 }
          }
        >
          Touch the blossom
        </motion.p>

      </div>
    </motion.div>
  )
}
