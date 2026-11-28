import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { BIRTHDAY_LETTER } from '../../data/birthdayLetter'
import letterAudioSrc from '../../assets/audio/WhatsApp Audio 2026-11-28 at 8.23.57 PM.mpeg'
import './LoveLetter.css'

/* ================================================================
   SUBTLE DECORATIONS
   Minimal floating petals & tiny white hearts.
================================================================ */
const LETTER_PETALS = [
  { id: 'lp0', left: '8%',  size: 7, duration: '14s', delay: '-2s', opacity: 0.28, drift: 20 },
  { id: 'lp1', left: '28%', size: 6, duration: '12s', delay: '-6s', opacity: 0.30, drift: -16 },
  { id: 'lp2', left: '56%', size: 8, duration: '16s', delay: '-4s', opacity: 0.24, drift: 18 },
  { id: 'lp3', left: '82%', size: 6, duration: '13s', delay: '-7s', opacity: 0.28, drift: -15 },
]

const LETTER_HEARTS = [
  { id: 'lh0', left: '16%', duration: '18s', delay: '-4s',  size: '0.78rem' },
  { id: 'lh1', left: '48%', duration: '20s', delay: '-10s', size: '0.7rem' },
  { id: 'lh2', left: '74%', duration: '17s', delay: '-2s',  size: '0.82rem' },
]

function LetterDecor() {
  return (
    <div className="ll-decor" aria-hidden="true">
      {LETTER_PETALS.map((p) => (
        <div
          key={p.id}
          className="ll-petal"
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
      {LETTER_HEARTS.map((h) => (
        <span
          key={h.id}
          className="ll-heart"
          style={{
            left:              h.left,
            fontSize:          h.size,
            animationDuration: h.duration,
            animationDelay:    h.delay,
          }}
        >
          ♡
        </span>
      ))}
    </div>
  )
}

/* ================================================================
   INTERACTIVE ENVELOPE
   Warm ivory paper, blush-pink lining, white heart seal, and
   staged opening animation.
================================================================ */
function EnvelopeStage({ phase, onOpen, reduced }) {
  const isOpening = phase === 'opening'

  return (
    <div className="ll-envelope-stage">
      {/* Intro heading */}
      <motion.header
        className="ll-intro"
        initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
        animate={{ opacity: isOpening ? 0.35 : 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <h1 className="ll-intro-heading">One last thing...</h1>
        <p className="ll-intro-sub">
          There&apos;s something I&apos;ve been wanting to tell you.
        </p>
      </motion.header>

      {/* Interactive Envelope */}
      <motion.button
        type="button"
        className="ll-envelope-btn"
        onClick={onOpen}
        disabled={isOpening}
        aria-label="Open your birthday letter"
        initial={reduced ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.85, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
        whileHover={!isOpening && !reduced ? { y: -4 } : undefined}
        whileTap={!isOpening && !reduced ? { scale: 0.98 } : undefined}
      >
        <div className="ll-envelope">
          {/* Blush-pink inner lining */}
          <div className="ll-env-lining" aria-hidden="true" />

          {/* Emerging letter peek */}
          <motion.div
            className="ll-env-letter-peek"
            aria-hidden="true"
            initial={{ y: 0 }}
            animate={isOpening ? { y: -56 } : { y: 0 }}
            transition={{ duration: 0.75, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="ll-peek-line ll-peek-line--short" />
            <div className="ll-peek-line" />
            <div className="ll-peek-line" />
          </motion.div>

          {/* Left, right & bottom paper folds */}
          <div className="ll-env-fold ll-env-fold--left" aria-hidden="true" />
          <div className="ll-env-fold ll-env-fold--right" aria-hidden="true" />
          <div className="ll-env-fold ll-env-fold--bottom" aria-hidden="true" />

          {/* Top flap (rotates open) */}
          <motion.div
            className="ll-env-flap"
            aria-hidden="true"
            initial={{ rotateX: 0 }}
            animate={isOpening ? { rotateX: 180 } : { rotateX: 0 }}
            transition={{ duration: 0.65, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          />

          {/* Addressed name on envelope */}
          <span className="ll-env-name">{BIRTHDAY_LETTER.envelopeLabel}</span>

          {/* Small white heart seal */}
          <AnimatePresence>
            {!isOpening && (
              <motion.span
                className="ll-env-seal"
                aria-hidden="true"
                initial={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.3, opacity: 0 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
              >
                ♡
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <span className="ll-env-hint">Tap the envelope to open</span>
      </motion.button>
    </div>
  )
}

/* ================================================================
   PRECOMPUTED WORD OFFSETS FOR RUNNING REVEAL
================================================================ */
const LETTER_OFFSETS = (() => {
  let offset = BIRTHDAY_LETTER.greeting.split(' ').length
  const paragraphs = BIRTHDAY_LETTER.paragraphs.map((p) => {
    const current = offset
    offset += p.split(' ').length
    return current
  })
  const closing = offset
  offset += BIRTHDAY_LETTER.closing.split(' ').length
  const signature = offset
  const totalWords = offset + BIRTHDAY_LETTER.signature.split(' ').length
  return { paragraphs, closing, signature, totalWords }
})()

/* ================================================================
   WORD-BY-WORD RUNNING TEXT
   Reveals words sequentially like a gentle reading animation.
================================================================ */
function AnimatedWords({ text, startIndex = 0, step = 0.042, baseDelay = 0.3, reduced }) {
  const words = text.split(' ')
  return (
    <>
      {words.map((word, i) => {
        const idx = startIndex + i
        return (
          <motion.span
            key={`${idx}-${word}`}
            className="ll-word"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.32,
              delay: reduced ? 0 : baseDelay + idx * step,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            {word}
            {i < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        )
      })}
    </>
  )
}

/* ================================================================
   LOVE LETTER
   Step 7: Personal birthday letter experience for Roobasree.

   Props:
     onContinue — navigates to the final surprise screen
================================================================ */
export default function LoveLetter({ onContinue }) {
  // 'envelope' | 'opening' | 'open'
  const [phase, setPhase] = useState('envelope')
  const [isLeaving, setIsLeaving] = useState(false)
  const timersRef = useRef([])
  const audioRef = useRef(null)
  const reduced = useReducedMotion()

  const stopAndCleanupAudio = useCallback(() => {
    if (audioRef.current) {
      try {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
        audioRef.current.src = ''
      } catch {
        // Ignore cleanup errors
      }
      audioRef.current = null
    }
  }, [])

  useEffect(() => {
    const timers = timersRef.current
    return () => {
      timers.forEach(clearTimeout)
      stopAndCleanupAudio()
    }
  }, [stopAndCleanupAudio])

  const handleOpenEnvelope = useCallback(() => {
    if (phase !== 'envelope') return
    setPhase('opening')

    // Start looping audio directly on user tap (prevents autoplay block & duplicates)
    try {
      if (!audioRef.current) {
        const audio = new Audio(letterAudioSrc)
        audio.loop = true
        audio.preload = 'auto'
        audioRef.current = audio
      }
      if (audioRef.current.paused) {
        const playPromise = audioRef.current.play()
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            // Gracefully ignore browser playback/format rejections
          })
        }
      }
    } catch {
      // Gracefully handle unsupported audio environments
    }

    const id = setTimeout(() => {
      setPhase('open')
    }, reduced ? 120 : 1050)
    timersRef.current.push(id)
  }, [phase, reduced])

  const handleContinue = useCallback(() => {
    if (isLeaving) return
    setIsLeaving(true)
    stopAndCleanupAudio()
    const id = setTimeout(() => {
      onContinue?.()
    }, reduced ? 150 : 550)
    timersRef.current.push(id)
  }, [isLeaving, onContinue, reduced, stopAndCleanupAudio])

  const isLetterOpen = phase === 'open'

  return (
    <motion.div
      className={`ll-root${isLetterOpen ? ' ll-root--open' : ''}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: isLeaving ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className={`ll-glow${isLetterOpen ? ' ll-glow--warm' : ''}`} aria-hidden="true" />
      <LetterDecor />

      <main className="ll-stage">
        <AnimatePresence mode="wait">
          {!isLetterOpen ? (
            <motion.div
              key="envelope-view"
              className="ll-view-wrap"
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <EnvelopeStage
                phase={phase}
                onOpen={handleOpenEnvelope}
                reduced={reduced}
              />
            </motion.div>
          ) : (
            <motion.article
              key="letter-view"
              className="ll-letter-wrap"
              aria-label="Personal birthday letter"
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: 28, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            >
              {/* Physical Stationery Sheet */}
              <div className="ll-paper">
                <div className="ll-paper-inner">
                  <span className="ll-paper-ornament" aria-hidden="true">♡</span>

                  <h1 className="ll-letter-greeting">
                    <AnimatedWords
                      text={BIRTHDAY_LETTER.greeting}
                      startIndex={0}
                      reduced={reduced}
                    />
                  </h1>

                  <div className="ll-letter-body">
                    {BIRTHDAY_LETTER.paragraphs.map((text, idx) => (
                      <p key={idx} className="ll-letter-paragraph">
                        <AnimatedWords
                          text={text}
                          startIndex={LETTER_OFFSETS.paragraphs[idx]}
                          reduced={reduced}
                        />
                      </p>
                    ))}
                  </div>

                  <div className="ll-letter-signoff">
                    <p className="ll-letter-closing">
                      <AnimatedWords
                        text={BIRTHDAY_LETTER.closing}
                        startIndex={LETTER_OFFSETS.closing}
                        reduced={reduced}
                      />
                    </p>
                    <p className="ll-letter-signature">
                      <AnimatedWords
                        text={BIRTHDAY_LETTER.signature}
                        startIndex={LETTER_OFFSETS.signature}
                        reduced={reduced}
                      />
                    </p>
                  </div>
                </div>
              </div>

              {/* Final Transition */}
              <motion.footer
                className="ll-footer"
                initial={reduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.75,
                  delay: reduced ? 0 : Math.min(0.3 + LETTER_OFFSETS.totalWords * 0.042 + 0.35, 6.2),
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <p className="ll-footer-lead">
                  And one last little surprise awaits...
                </p>
                <motion.button
                  type="button"
                  className="ll-cta-btn"
                  onClick={handleContinue}
                  disabled={isLeaving}
                  whileHover={!isLeaving ? { y: -2 } : undefined}
                  whileTap={!isLeaving ? { scale: 0.97 } : undefined}
                >
                  <span>Open your final surprise</span>
                  <motion.span
                    className="ll-cta-arrow"
                    aria-hidden="true"
                    animate={reduced ? undefined : { x: [0, 4, 0] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <ArrowRight size={16} strokeWidth={1.6} />
                  </motion.span>
                </motion.button>
              </motion.footer>
            </motion.article>
          )}
        </AnimatePresence>
      </main>
    </motion.div>
  )
}
