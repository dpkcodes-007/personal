import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { ArrowRight, Mic, MicOff, Wind } from 'lucide-react'
import './CakeCelebration.css'

/* ================================================================
   CONSTANTS
================================================================ */
const CANDLE_POSITIONS = [
  { id: 0, x: 142, y: 112, height: 34, stripe: '#E9A8B7' },
  { id: 1, x: 166, y: 108, height: 38, stripe: '#DF97A8' },
  { id: 2, x: 190, y: 105, height: 42, stripe: '#D48397' },
  { id: 3, x: 214, y: 108, height: 38, stripe: '#DF97A8' },
  { id: 4, x: 238, y: 112, height: 34, stripe: '#E9A8B7' },
]

const CONFETTI_PALETTE = ['#F5C4CF', '#EAB8C5', '#FFFAF5', '#FBE5B4', '#D994A0', '#A7BFA9']

/* ================================================================
   CANDLE FLAME & SMOKE
================================================================ */
function CandleFlame({ x, y, phase, index, reduced }) {
  const isLit = phase === 'lit' || phase === 'extinguishing'
  const isFlickering = phase === 'extinguishing'
  const showSmoke = phase === 'wished' || phase === 'ready-to-cut' || phase === 'cut'

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Wick */}
      <line x1="0" y1="0" x2="0" y2="-6" stroke="#6E5256" strokeWidth="1.4" strokeLinecap="round" />

      {/* Lit flame */}
      <AnimatePresence>
        {isLit && (
          <motion.g
            key="flame"
            style={{ transformOrigin: '0px -6px' }}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={
              isFlickering
                ? {
                    scale: [1, 1.25, 0.55, 1.1, 0.2],
                    x: [0, -3, 3.5, -2, 0],
                    opacity: [1, 0.9, 0.7, 0.45, 0],
                  }
                : reduced
                  ? { opacity: 1, scale: 1 }
                  : {
                      opacity: 1,
                      scale: 1,
                      scaleY: [1, 1.09, 0.96, 1.05, 1],
                      scaleX: [1, 0.95, 1.04, 0.97, 1],
                      rotate: [-1.5, 2, -1, 1.5, -1.5],
                    }
            }
            exit={{ opacity: 0, scale: 0.1, transition: { duration: 0.25 } }}
            transition={
              isFlickering
                ? { duration: 0.36, ease: 'easeOut' }
                : {
                    opacity: { duration: 0.4 },
                    scale: { duration: 0.4 },
                    duration: 1.4 + (index % 3) * 0.2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }
            }
          >
            {/* Ambient warm halo */}
            <circle cx="0" cy="-16" r="14" fill="url(#cc-flame-halo)" />
            {/* Outer golden-amber flame */}
            <path
              d="M 0 -27 C 6 -20, 7 -11, 0 -6 C -7 -11, -6 -20, 0 -27 Z"
              fill="url(#cc-flame-outer)"
            />
            {/* Inner bright core */}
            <path
              d="M 0 -21 C 3 -16, 3.2 -10, 0 -7 C -3.2 -10, -3 -16, 0 -21 Z"
              fill="url(#cc-flame-core)"
            />
          </motion.g>
        )}
      </AnimatePresence>

      {/* Gentle smoke wisp after extinguishing */}
      {showSmoke && !reduced && (
        <motion.path
          d="M 0 -7 Q -4 -18 2 -28 Q 6 -38 -2 -48"
          fill="none"
          stroke="#B9A4A7"
          strokeWidth="1.6"
          strokeLinecap="round"
          initial={{ opacity: 0, pathLength: 0, y: 0 }}
          animate={{ opacity: [0, 0.55, 0.3, 0], pathLength: [0, 0.85, 1], y: -14 }}
          transition={{ duration: 2.2, delay: index * 0.08, ease: 'easeOut' }}
        />
      )}
    </g>
  )
}

/* ================================================================
   MINI CAKE FLORAL ACCENTS
================================================================ */
function MiniCakeFlower({ x, y, scale = 1, variant = 'rose' }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <path d="M -8 2 C -12 -3, -6 -7, -2 -2 Z" fill="#8AA48E" />
      <path d="M 8 2 C 12 -3, 6 -7, 2 -2 Z" fill="#8AA48E" />
      {variant === 'rose' ? (
        <>
          <circle cx="0" cy="0" r="6" fill="#EDB8C6" />
          <circle cx="0" cy="0" r="3.6" fill="#D48397" />
          <circle cx="-0.5" cy="-0.5" r="1.5" fill="#A65F70" />
        </>
      ) : (
        <>
          {[0, 72, 144, 216, 288].map((a) => {
            const rad = (a * Math.PI) / 180
            return (
              <circle
                key={a}
                cx={Math.cos(rad) * 3.2}
                cy={Math.sin(rad) * 3.2}
                r="2.6"
                fill="#FFFAF5"
              />
            )
          })}
          <circle cx="0" cy="0" r="2" fill="#EBB878" />
        </>
      )}
    </g>
  )
}

/* ================================================================
   LAYERED BIRTHDAY CAKE (SVG)
   Supports realistic left/right separation + inner slice reveal
   when cut.
================================================================ */
function CakeHalf({ clipId, phase }) {
  return (
    <g clipPath={`url(#${clipId})`}>
      {/* Pedestal cake stand */}
      <ellipse cx="190" cy="316" rx="74" ry="11" fill="#F2E4E4" stroke="#E4CECE" strokeWidth="1" />
      <path d="M 176 286 Q 178 302 164 314 L 216 314 Q 202 302 204 286 Z" fill="url(#cc-stand-grad)" />
      <ellipse cx="190" cy="285" rx="126" ry="16" fill="#FFFAF5" stroke="#EAD7D8" strokeWidth="1.2" />
      <ellipse cx="190" cy="283" rx="116" ry="12" fill="#FFF4F3" />

      {/* ── Bottom Tier ── */}
      <path
        d="M 84 214 L 84 274 C 84 286, 296 286, 296 274 L 296 214 Z"
        fill="url(#cc-cake-pink)"
      />
      {/* Bottom tier subtle sponge/cream band */}
      <path
        d="M 84 244 C 84 254, 296 254, 296 244 L 296 250 C 296 260, 84 260, 84 250 Z"
        fill="#FFFAF5"
        opacity="0.7"
      />
      {/* Bottom tier top surface */}
      <ellipse cx="190" cy="214" rx="106" ry="15" fill="#FCE8EC" />
      {/* Ivory frosting drips on bottom tier */}
      <path
        d="M 84 214 C 84 228, 98 232, 102 222 C 106 238, 120 242, 124 226 C 130 234, 144 234, 148 224 C 154 244, 170 244, 174 226 C 182 236, 198 236, 206 226 C 212 242, 228 242, 232 226 C 238 234, 252 234, 256 224 C 262 240, 276 236, 278 222 C 284 232, 296 228, 296 214 C 296 204, 84 204, 84 214 Z"
        fill="url(#cc-ivory-icing)"
      />
      {/* Piped pearl border at bottom */}
      {Array.from({ length: 15 }, (_, i) => {
        const px = 92 + i * 14
        const py = 276 + Math.sin((i / 14) * Math.PI) * 5
        return <circle key={i} cx={px} cy={py} r="4.8" fill="#FFFAF5" stroke="#F0DCDC" strokeWidth="0.6" />
      })}

      {/* ── Top Tier ── */}
      <path
        d="M 116 144 L 116 208 C 116 219, 264 219, 264 208 L 264 144 Z"
        fill="url(#cc-cake-ivory)"
      />
      {/* Top tier blush cream layer line */}
      <path
        d="M 116 176 C 116 184, 264 184, 264 176 L 264 181 C 264 189, 116 189, 116 181 Z"
        fill="#F4CFD7"
        opacity="0.85"
      />
      {/* Top tier surface */}
      <ellipse cx="190" cy="144" rx="74" ry="12" fill="#FFFDFB" stroke="#F4DFE2" strokeWidth="1" />
      {/* Blush pink glaze drips on top tier */}
      <path
        d="M 116 144 C 116 156, 128 160, 132 150 C 138 168, 150 168, 154 152 C 160 162, 174 162, 178 152 C 184 172, 198 172, 202 152 C 208 162, 222 162, 226 152 C 232 166, 244 166, 248 150 C 252 160, 264 156, 264 144 C 264 136, 116 136, 116 144 Z"
        fill="url(#cc-blush-drip)"
      />

      {/* Floral decorations on cake */}
      <MiniCakeFlower x={122} y={208} scale={0.95} variant="rose" />
      <MiniCakeFlower x={144} y={214} scale={0.8} variant="white" />
      <MiniCakeFlower x={258} y={208} scale={0.95} variant="rose" />
      <MiniCakeFlower x={236} y={214} scale={0.8} variant="white" />
      <MiniCakeFlower x={190} y={216} scale={0.9} variant="rose" />

      {/* ── Five Birthday Candles ── */}
      {CANDLE_POSITIONS.map((c, idx) => (
        <g key={c.id}>
          <rect
            x={c.x - 3.5}
            y={c.y}
            width="7"
            height={c.height}
            rx="2.5"
            fill="#FFFAF5"
            stroke="#EAD4D7"
            strokeWidth="0.7"
          />
          {/* Delicate diagonal stripe */}
          <line x1={c.x - 3} y1={c.y + 8} x2={c.x + 3} y2={c.y + 13} stroke={c.stripe} strokeWidth="2.2" />
          <line x1={c.x - 3} y1={c.y + 18} x2={c.x + 3} y2={c.y + 23} stroke={c.stripe} strokeWidth="2.2" />
          <CandleFlame x={c.x} y={c.y} phase={phase} index={idx} reduced={false} />
        </g>
      ))}
    </g>
  )
}

function InteractiveCake({ phase, dragLine, onPointerDown, onPointerMove, onPointerUp }) {
  const isCut = phase === 'cut'
  const canCut = phase === 'ready-to-cut'

  return (
    <div
      className={`cc-cake-stage${canCut ? ' cc-cake-stage--cuttable' : ''}`}
      onPointerDown={canCut ? onPointerDown : undefined}
      onPointerMove={canCut ? onPointerMove : undefined}
      onPointerUp={canCut ? onPointerUp : undefined}
      onPointerCancel={canCut ? onPointerUp : undefined}
      role={canCut ? 'application' : undefined}
      aria-label={canCut ? 'Interactive birthday cake. Swipe across to cut.' : 'Birthday cake with five candles'}
    >
      <svg viewBox="0 0 380 340" className="cc-cake-svg">
        <defs>
          <clipPath id="cc-clip-left">
            <rect x="0" y="0" width="190" height="340" />
          </clipPath>
          <clipPath id="cc-clip-right">
            <rect x="190" y="0" width="190" height="340" />
          </clipPath>

          {/* Soft cake shadow */}
          <radialGradient id="cc-shadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#A65F70" stopOpacity="0.22" />
            <stop offset="70%" stopColor="#A65F70" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#A65F70" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="cc-stand-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#EFE3E4" />
            <stop offset="50%" stopColor="#FFFAF5" />
            <stop offset="100%" stopColor="#E6D5D7" />
          </linearGradient>

          <linearGradient id="cc-cake-pink" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#E9A8B7" />
            <stop offset="48%" stopColor="#FADCE3" />
            <stop offset="100%" stopColor="#DF99A9" />
          </linearGradient>

          <linearGradient id="cc-cake-ivory" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F5E7E6" />
            <stop offset="50%" stopColor="#FFFAF5" />
            <stop offset="100%" stopColor="#EFE0DF" />
          </linearGradient>

          <linearGradient id="cc-ivory-icing" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#F8EAEB" />
          </linearGradient>

          <linearGradient id="cc-blush-drip" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F7D2DC" />
            <stop offset="100%" stopColor="#E49CAD" />
          </linearGradient>

          {/* Flame gradients */}
          <radialGradient id="cc-flame-halo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFD782" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FFD782" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="cc-flame-outer" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFE599" />
            <stop offset="55%" stopColor="#F6AD55" />
            <stop offset="100%" stopColor="#DD784A" />
          </linearGradient>
          <linearGradient id="cc-flame-core" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#FFF0B8" />
          </linearGradient>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="190" cy="322" rx="122" ry="15" fill="url(#cc-shadow)" />

        {/* Subtle inner slice reveal when cake separates */}
        <AnimatePresence>
          {isCut && (
            <motion.g
              initial={{ opacity: 0, scaleY: 0.9 }}
              animate={{ opacity: 1, scaleY: 1 }}
              transition={{ duration: 0.45, delay: 0.1 }}
            >
              {/* Inner sponge & cream filling */}
              <rect x="174" y="146" width="32" height="62" rx="2" fill="#FBE8EC" />
              <rect x="174" y="164" width="32" height="5" fill="#FFFAF5" />
              <rect x="174" y="182" width="32" height="5" fill="#FFFAF5" />
              <rect x="170" y="216" width="40" height="62" rx="2" fill="#F6D5DD" />
              <rect x="170" y="236" width="40" height="6" fill="#FFFAF5" />
              <rect x="170" y="256" width="40" height="6" fill="#FFFAF5" />
            </motion.g>
          )}
        </AnimatePresence>

        {/* Left cake half */}
        <motion.g
          style={{ transformOrigin: '190px 285px' }}
          animate={
            isCut
              ? { x: -18, rotate: -2.5 }
              : { x: 0, rotate: 0 }
          }
          transition={{ type: 'spring', stiffness: 160, damping: 18 }}
        >
          <CakeHalf clipId="cc-clip-left" phase={phase} />
        </motion.g>

        {/* Right cake half */}
        <motion.g
          style={{ transformOrigin: '190px 285px' }}
          animate={
            isCut
              ? { x: 18, rotate: 2.5 }
              : { x: 0, rotate: 0 }
          }
          transition={{ type: 'spring', stiffness: 160, damping: 18 }}
        >
          <CakeHalf clipId="cc-clip-right" phase={phase} />
        </motion.g>

        {/* Subtle swipe guide pulse before cutting */}
        {canCut && !dragLine && (
          <motion.g
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.15, 0.55, 0.15] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <line
              x1="120"
              y1="196"
              x2="260"
              y2="196"
              stroke="#A65F70"
              strokeWidth="1.5"
              strokeDasharray="5 5"
              strokeLinecap="round"
            />
          </motion.g>
        )}
      </svg>

      {/* Active pointer drag cutting guide overlay */}
      {dragLine && (
        <svg className="cc-drag-overlay" aria-hidden="true">
          <line
            x1={dragLine.x1}
            y1={dragLine.y1}
            x2={dragLine.x2}
            y2={dragLine.y2}
            stroke="#A65F70"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="6 4"
          />
          <circle cx={dragLine.x2} cy={dragLine.y2} r="5" fill="#FFFAF5" stroke="#A65F70" strokeWidth="2" />
        </svg>
      )}
    </div>
  )
}

/* ================================================================
   CELEBRATION PETAL & CONFETTI BURST
================================================================ */
function CelebrationBurst({ particles }) {
  return (
    <div className="cc-burst-layer" aria-hidden="true">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className={p.isPetal ? 'cc-burst-petal' : 'cc-burst-confetti'}
          style={{
            left:            p.originX,
            top:             p.originY,
            width:           p.size,
            height:          p.isPetal ? p.size * 1.5 : p.size * 0.7,
            backgroundColor: p.color,
          }}
          initial={{ opacity: 0, scale: 0, x: 0, y: 0, rotate: p.angle }}
          animate={{
            opacity: [0, 0.95, 0.75, 0],
            scale:   [0, 1, 0.85, 0.5],
            x:       p.driftX,
            y:       p.driftY,
            rotate:  p.rotateEnd,
          }}
          transition={{
            duration: p.duration,
            delay:    p.delay,
            ease:     [0.22, 1, 0.36, 1],
          }}
        />
      ))}
    </div>
  )
}

/* ================================================================
   CAKE CELEBRATION
   Step 5 (Parts 2–5): Blow candles (Mic or button) -> Cut cake
   (Swipe/drag or button) -> Continue.
================================================================ */
export default function CakeCelebration({ onContinue }) {
  // 'lit' | 'extinguishing' | 'wished' | 'ready-to-cut' | 'cut'
  const [phase, setPhase] = useState('lit')
  const [micStatus, setMicStatus] = useState('idle') // 'idle' | 'listening' | 'denied' | 'unsupported'
  const [dragLine, setDragLine] = useState(null)
  const [particles, setParticles] = useState([])
  const [isLeaving, setIsLeaving] = useState(false)

  const stageRef = useRef(null)
  const dragStartRef = useRef(null)
  const micStreamRef = useRef(null)
  const audioCtxRef = useRef(null)
  const rafRef = useRef(null)
  const blowFramesRef = useRef(0)
  const timersRef = useRef([])
  const reduced = useReducedMotion()

  const scheduleTimer = useCallback((fn, ms) => {
    const id = setTimeout(fn, ms)
    timersRef.current.push(id)
    return id
  }, [])

  /* ── Clean up microphone & audio context ── */
  const stopMicrophone = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop())
      micStreamRef.current = null
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => {})
      audioCtxRef.current = null
    }
    blowFramesRef.current = 0
  }, [])

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      stopMicrophone()
      timers.forEach(clearTimeout)
    }
  }, [stopMicrophone])

  /* ── Spawn celebration particles ── */
  const spawnCelebration = useCallback((count = 24) => {
    if (reduced) return
    const rect = stageRef.current?.getBoundingClientRect()
    const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2
    const cy = rect ? rect.top + rect.height * 0.45 : window.innerHeight * 0.45

    setParticles(
      Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * 360 + (Math.random() - 0.5) * 20
        const distance = 70 + Math.random() * 145
        const rad = (angle * Math.PI) / 180
        return {
          id:        `${Date.now()}-${i}`,
          originX:   cx,
          originY:   cy,
          angle,
          driftX:    Math.cos(rad) * distance + (Math.random() - 0.5) * 45,
          driftY:    Math.sin(rad) * distance - 10 + Math.random() * 65,
          rotateEnd: angle + 200 + (Math.random() - 0.5) * 140,
          duration:  1.3 + Math.random() * 0.65,
          delay:     Math.random() * 0.18,
          size:      6 + Math.random() * 7,
          color:     CONFETTI_PALETTE[i % CONFETTI_PALETTE.length],
          isPetal:   i % 2 === 0,
        }
      })
    )
  }, [reduced])

  /* ── Extinguish all candles ── */
  const extinguishCandles = useCallback(() => {
    if (phase !== 'lit') return
    stopMicrophone()
    setMicStatus('idle')
    setPhase('extinguishing')

    scheduleTimer(() => {
      setPhase('wished')
      spawnCelebration(16)
    }, reduced ? 100 : 380)

    scheduleTimer(() => {
      setPhase('ready-to-cut')
    }, reduced ? 700 : 1850)
  }, [phase, stopMicrophone, scheduleTimer, spawnCelebration, reduced])

  /* ── Method A: Optional Microphone Blow Detection ── */
  const handleToggleMic = useCallback(async () => {
    if (phase !== 'lit') return

    if (micStatus === 'listening') {
      stopMicrophone()
      setMicStatus('idle')
      return
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicStatus('unsupported')
      return
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) {
      setMicStatus('unsupported')
      return
    }

    let ctx
    try {
      // Create & resume AudioContext synchronously inside user tap (required for iOS Safari)
      ctx = new AudioCtx()
      audioCtxRef.current = ctx
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {})
      }

      let stream
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: true,
          },
        })
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      }
      micStreamRef.current = stream

      if (ctx.state === 'suspended') {
        await ctx.resume()
      }

      const source = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 512
      source.connect(analyser)

      const data = new Uint8Array(analyser.fftSize)
      blowFramesRef.current = 0
      let baseline = 0.012
      let warmupFrames = 0
      setMicStatus('listening')

      const detectBlow = () => {
        if (!micStreamRef.current) return
        analyser.getByteTimeDomainData(data)

        let sumSquares = 0
        for (let i = 0; i < data.length; i += 1) {
          const normalized = (data[i] - 128) / 128
          sumSquares += normalized * normalized
        }
        const rms = Math.sqrt(sumSquares / data.length)

        if (warmupFrames < 8) {
          baseline = warmupFrames === 0 ? rms : baseline * 0.7 + rms * 0.3
          warmupFrames += 1
        } else {
          const threshold = Math.max(0.032, Math.min(0.09, baseline * 2.3))
          if (rms > threshold) {
            blowFramesRef.current += rms > 0.085 ? 2 : 1
            if (blowFramesRef.current >= 2) {
              extinguishCandles()
              return
            }
          } else {
            baseline = baseline * 0.96 + rms * 0.04
            blowFramesRef.current = Math.max(0, blowFramesRef.current - 1)
          }
        }

        rafRef.current = requestAnimationFrame(detectBlow)
      }

      rafRef.current = requestAnimationFrame(detectBlow)
    } catch {
      if (ctx && ctx.state !== 'closed' && audioCtxRef.current === ctx) {
        ctx.close().catch(() => {})
        audioCtxRef.current = null
      }
      stopMicrophone()
      setMicStatus('denied')
    }
  }, [phase, micStatus, stopMicrophone, extinguishCandles])

  /* ── Cut the cake (swipe or button) ── */
  const handleCutCake = useCallback(() => {
    if (phase !== 'ready-to-cut') return
    setDragLine(null)
    dragStartRef.current = null
    setPhase('cut')
    spawnCelebration(28)
  }, [phase, spawnCelebration])

  const handlePointerDown = useCallback((e) => {
    if (phase !== 'ready-to-cut') return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    dragStartRef.current = { x, y, rect }
    setDragLine({ x1: x, y1: y, x2: x, y2: y })
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }, [phase])

  const handlePointerMove = useCallback((e) => {
    if (phase !== 'ready-to-cut' || !dragStartRef.current) return
    const { x: startX, y: startY, rect } = dragStartRef.current
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    setDragLine({ x1: startX, y1: startY, x2: x, y2: y })

    const dist = Math.hypot(x - startX, y - startY)
    if (dist >= 55) {
      handleCutCake()
    }
  }, [phase, handleCutCake])

  const handlePointerUp = useCallback(() => {
    dragStartRef.current = null
    setDragLine(null)
  }, [])

  /* ── Next page navigation ── */
  const handleContinue = useCallback(() => {
    if (isLeaving) return
    setIsLeaving(true)
    scheduleTimer(() => {
      onContinue?.()
    }, reduced ? 150 : 500)
  }, [isLeaving, onContinue, scheduleTimer, reduced])

  const isBlownOut = phase !== 'lit' && phase !== 'extinguishing'

  return (
    <motion.div
      className="cc-root"
      initial={{ opacity: 0 }}
      animate={{ opacity: isLeaving ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="cc-glow" aria-hidden="true" />
      <CelebrationBurst particles={particles} />

      <main className="cc-stage" ref={stageRef}>
        {/* ── Top Prompt Area ── */}
        <header className="cc-header">
          <AnimatePresence mode="wait">
            {(phase === 'lit' || phase === 'extinguishing') && (
              <motion.div
                key="wish-prompt"
                className="cc-prompt-block"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <h1 className="cc-heading">Make a wish, birthday girl...</h1>
                <p className="cc-subheading">Blow out your candles</p>
              </motion.div>
            )}

            {phase === 'wished' && (
              <motion.div
                key="wished-msg"
                className="cc-prompt-block"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                <h1 className="cc-heading">Your wish is between you and the stars. ♡</h1>
                <p className="cc-subheading">May every beautiful thing find its way to you.</p>
              </motion.div>
            )}

            {phase === 'ready-to-cut' && (
              <motion.div
                key="cut-prompt"
                className="cc-prompt-block"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="cc-wish-echo">Your wish is between you and the stars. ♡</p>
                <h1 className="cc-heading">Now it&apos;s time to cut your cake!</h1>
                <p className="cc-subheading">Swipe across the cake or tap below</p>
              </motion.div>
            )}

            {phase === 'cut' && (
              <motion.div
                key="cut-done"
                className="cc-prompt-block"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              >
                <span className="cc-script-accent">Sweet wishes</span>
                <h1 className="cc-heading">A sweet moment, just for you. ♡</h1>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* ── Interactive Cake ── */}
        <motion.section
          className="cc-cake-section"
          initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        >
          <InteractiveCake
            phase={phase}
            dragLine={dragLine}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
          />
        </motion.section>

        {/* ── Controls & Actions ── */}
        <footer className="cc-actions">
          <AnimatePresence mode="wait">
            {!isBlownOut && (
              <motion.div
                key="blow-controls"
                className="cc-controls-stack"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.4 }}
              >
                <div className="cc-btn-row">
                  <button
                    type="button"
                    className={`cc-btn cc-btn--secondary${micStatus === 'listening' ? ' cc-btn--listening' : ''}`}
                    onClick={handleToggleMic}
                    disabled={phase === 'extinguishing'}
                  >
                    {micStatus === 'listening' ? <MicOff size={16} /> : <Mic size={16} />}
                    <span>
                      {micStatus === 'listening' ? 'Listening… blow now' : 'Use microphone'}
                    </span>
                  </button>

                  <button
                    type="button"
                    className="cc-btn cc-btn--primary"
                    onClick={extinguishCandles}
                    disabled={phase === 'extinguishing'}
                  >
                    <Wind size={16} />
                    <span>Blow out candles</span>
                  </button>
                </div>

                <p className="cc-helper-note">
                  {micStatus === 'denied' && 'Microphone permission was declined — tap "Blow out candles" instead.'}
                  {micStatus === 'unsupported' && 'Microphone isn\'t supported here — tap "Blow out candles" instead.'}
                  {(micStatus === 'idle' || micStatus === 'listening') &&
                    'Microphone is optional · audio is never recorded or stored'}
                </p>
              </motion.div>
            )}

            {phase === 'ready-to-cut' && (
              <motion.div
                key="cut-controls"
                className="cc-controls-stack"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.4 }}
              >
                <button
                  type="button"
                  className="cc-btn cc-btn--primary"
                  onClick={handleCutCake}
                >
                  <span>Cut the cake</span>
                </button>
              </motion.div>
            )}

            {phase === 'cut' && (
              <motion.div
                key="next-controls"
                className="cc-controls-stack"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <motion.button
                  type="button"
                  className="cc-btn cc-btn--primary"
                  onClick={handleContinue}
                  disabled={isLeaving}
                  whileHover={!isLeaving ? { y: -2 } : undefined}
                  whileTap={!isLeaving ? { scale: 0.97 } : undefined}
                >
                  <span>There&apos;s more waiting for you</span>
                  <motion.span
                    className="cc-cta-arrow"
                    aria-hidden="true"
                    animate={reduced ? undefined : { x: [0, 4, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <ArrowRight size={16} strokeWidth={1.6} />
                  </motion.span>
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </footer>
      </main>
    </motion.div>
  )
}
