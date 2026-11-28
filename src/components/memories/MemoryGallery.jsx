import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { ArrowRight, Camera, ChevronLeft, ChevronRight, Play, X } from 'lucide-react'
import finalAudioSrc from '../../assets/audio/final.mpeg'
import { MEMORY_ITEMS } from './memoryData'
import './MemoryGallery.css'

/* ================================================================
   SUBTLE BACKGROUND DECORATIONS
   Minimal floating petals & delicate white hearts.
================================================================ */
const FLOATING_PETALS = [
  { id: 'p0', left: '6%',  size: 7, duration: '15s', delay: '-2s', opacity: 0.28, drift: 22 },
  { id: 'p1', left: '24%', size: 6, duration: '13s', delay: '-6s', opacity: 0.30, drift: -18 },
  { id: 'p2', left: '54%', size: 8, duration: '16s', delay: '-4s', opacity: 0.24, drift: 20 },
  { id: 'p3', left: '78%', size: 6, duration: '14s', delay: '-8s', opacity: 0.28, drift: -16 },
  { id: 'p4', left: '92%', size: 7, duration: '17s', delay: '-1s', opacity: 0.25, drift: 14 },
]

const FLOATING_HEARTS = [
  { id: 'h0', left: '14%', duration: '18s', delay: '-5s',  size: '0.8rem' },
  { id: 'h1', left: '43%', duration: '20s', delay: '-11s', size: '0.7rem' },
  { id: 'h2', left: '68%', duration: '17s', delay: '-3s',  size: '0.85rem' },
  { id: 'h3', left: '85%', duration: '19s', delay: '-9s',  size: '0.72rem' },
]

function ScrapbookDecor() {
  return (
    <div className="mg-decor" aria-hidden="true">
      {FLOATING_PETALS.map((p) => (
        <div
          key={p.id}
          className="mg-petal"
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
      {FLOATING_HEARTS.map((h) => (
        <span
          key={h.id}
          className="mg-heart"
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
   POLAROID MEMORY CARD
================================================================ */
function MemoryCard({ item, index, onOpen, reduced }) {
  const isPlaceholder = !item.src
  const entryDelay = reduced ? 0 : 0.45 + index * 0.28
  const startTilt = index % 2 === 0 ? -5 : 5

  return (
    <motion.article
      className={`mg-card mg-card--${item.size}`}
      initial={
        reduced
          ? { opacity: 1 }
          : { opacity: 0, y: 40, scale: 0.9, rotate: startTilt, filter: 'blur(4px)' }
      }
      animate={{ opacity: 1, y: 0, scale: 1, rotate: 0, filter: 'blur(0px)' }}
      transition={{
        duration: 0.85,
        delay: entryDelay,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      <motion.button
        type="button"
        className="mg-polaroid"
        style={{ '--card-rotate': `${item.rotate}deg` }}
        onClick={() => onOpen(index)}
        whileHover={reduced ? undefined : { y: -8, scale: 1.025, rotate: 0 }}
        whileTap={reduced ? undefined : { scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        aria-label={
          isPlaceholder
            ? `Open photo placeholder ${index + 1}`
            : item.caption || item.alt || `Open memory ${index + 1}`
        }
      >
        {/* Subtle washi-tape accent */}
        <span className="mg-tape" aria-hidden="true" />

        <div className={`mg-photo-frame mg-photo-frame--${item.aspect}`}>
          {item.src ? (
            <motion.img
              src={item.src}
              alt={item.alt || `Memory ${index + 1}`}
              loading="lazy"
              decoding="async"
              className="mg-photo"
              initial={reduced ? undefined : { scale: 1.08 }}
              animate={reduced ? undefined : { scale: 1 }}
              transition={{ duration: 1.1, delay: entryDelay + 0.1, ease: [0.16, 1, 0.3, 1] }}
            />
          ) : (
            <div className="mg-placeholder">
              <Camera size={22} strokeWidth={1.4} className="mg-placeholder-icon" />
              <span className="mg-placeholder-badge">Photo Placeholder</span>
              <span className="mg-placeholder-file">{item.filename}</span>
            </div>
          )}
        </div>

        <div className="mg-polaroid-footer">
          {item.caption ? (
            <p className="mg-caption">{item.caption}</p>
          ) : isPlaceholder ? (
            <p className="mg-caption mg-caption--placeholder">
              Awaiting your photograph
            </p>
          ) : (
            <span className="mg-caption-spacer" aria-hidden="true" />
          )}
        </div>
      </motion.button>
    </motion.article>
  )
}

/* ================================================================
   FULL-SCREEN LIGHTBOX
   Supports original proportions, prev/next, close, keyboard, and
   mobile swipe gestures.
================================================================ */
function MemoryLightbox({ items, activeIndex, onClose, onChangeIndex, reduced }) {
  const swipeStartX = useRef(null)
  const item = activeIndex !== null ? items[activeIndex] : null

  const handlePrev = useCallback(() => {
    if (activeIndex === null) return
    onChangeIndex((activeIndex - 1 + items.length) % items.length)
  }, [activeIndex, items.length, onChangeIndex])

  const handleNext = useCallback(() => {
    if (activeIndex === null) return
    onChangeIndex((activeIndex + 1) % items.length)
  }, [activeIndex, items.length, onChangeIndex])

  useEffect(() => {
    if (activeIndex === null) return undefined
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') handlePrev()
      if (e.key === 'ArrowRight') handleNext()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeIndex, onClose, handlePrev, handleNext])

  const handlePointerDown = (e) => {
    swipeStartX.current = e.clientX
  }

  const handlePointerUp = (e) => {
    if (swipeStartX.current === null) return
    const deltaX = e.clientX - swipeStartX.current
    swipeStartX.current = null
    if (deltaX > 45) handlePrev()
    else if (deltaX < -45) handleNext()
  }

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          className="mg-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Memory photograph viewer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28 }}
          onClick={onClose}
        >
          <motion.div
            className="mg-lightbox-panel"
            initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 8 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
          >
            {/* Close button */}
            <button
              type="button"
              className="mg-lb-close"
              onClick={onClose}
              aria-label="Close photo viewer"
            >
              <X size={20} strokeWidth={1.7} />
            </button>

            {/* Photo in original proportions */}
            <div className="mg-lb-media">
              {item.src ? (
                <img
                  src={item.src}
                  alt={item.alt || `Memory ${activeIndex + 1}`}
                  className="mg-lb-img"
                />
              ) : (
                <div className="mg-lb-placeholder">
                  <Camera size={32} strokeWidth={1.3} className="mg-placeholder-icon" />
                  <p className="mg-lb-placeholder-title">Temporary Photo Placeholder</p>
                  <p className="mg-lb-placeholder-sub">
                    Add <code>{item.filename}</code> inside{' '}
                    <code>src/assets/images/memories/</code>
                  </p>
                </div>
              )}
            </div>

            {/* Caption + Nav controls */}
            <div className="mg-lb-footer">
              {item.caption && <p className="mg-lb-caption">{item.caption}</p>}

              <div className="mg-lb-nav">
                <button
                  type="button"
                  className="mg-lb-nav-btn"
                  onClick={handlePrev}
                  aria-label="Previous memory"
                >
                  <ChevronLeft size={18} />
                </button>
                <span className="mg-lb-counter">
                  {activeIndex + 1} / {items.length}
                </span>
                <button
                  type="button"
                  className="mg-lb-nav-btn"
                  onClick={handleNext}
                  aria-label="Next memory"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ================================================================
   MEMORY GALLERY
   Step 6: Personal photo scrapbook for Roobasree.
================================================================ */
export default function MemoryGallery({ onContinue }) {
  const [activeIndex, setActiveIndex] = useState(null)
  const [isLeaving, setIsLeaving] = useState(false)
  const [songEnded, setSongEnded] = useState(false)
  const timerRef = useRef(null)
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
    const audio = new Audio(finalAudioSrc)
    audio.loop = false
    audio.preload = 'auto'
    audioRef.current = audio

    const handleEnded = () => {
      setSongEnded(true)
    }

    audio.addEventListener('ended', handleEnded)

    const playPromise = audio.play()
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setSongEnded(true)
      })
    }

    return () => {
      audio.removeEventListener('ended', handleEnded)
      clearTimeout(timerRef.current)
      stopAndCleanupAudio()
    }
  }, [stopAndCleanupAudio])

  const handlePlayAgain = useCallback(() => {
    if (!audioRef.current) return
    setSongEnded(false)
    try {
      audioRef.current.currentTime = 0
      const playPromise = audioRef.current.play()
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setSongEnded(true)
        })
      }
    } catch {
      setSongEnded(true)
    }
  }, [])

  const handleContinue = useCallback(() => {
    if (isLeaving) return
    setIsLeaving(true)
    stopAndCleanupAudio()
    clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => {
      onContinue?.()
    }, reduced ? 150 : 500)
  }, [isLeaving, onContinue, reduced, stopAndCleanupAudio])

  return (
    <motion.div
      className="mg-root"
      initial={{ opacity: 0 }}
      animate={{ opacity: isLeaving ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="mg-glow" aria-hidden="true" />
      <ScrapbookDecor />

      <div className="mg-top-bar">
        <AnimatePresence>
          {songEnded && (
            <motion.button
              type="button"
              className="mg-music-btn"
              onClick={handlePlayAgain}
              disabled={isLeaving}
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: -6, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.95 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <Play size={14} strokeWidth={1.8} />
              <span>Play song again</span>
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <main className="mg-container">
        {/* ── Section Introduction ── */}
        <header className="mg-header">
          <motion.span
            className="mg-script-accent"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            Just you
          </motion.span>

          <motion.h1
            className="mg-heading"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 14, filter: 'blur(3px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.85, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            My favourite view, in every frame.
          </motion.h1>

          <motion.p
            className="mg-subheading"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
          >
            Every smile of yours is a memory I want to keep.
          </motion.p>
        </header>

        {/* ── Editorial Scrapbook Grid ── */}
        <section className="mg-grid" aria-label="Memory photo scrapbook">
          {MEMORY_ITEMS.map((item, idx) => (
            <MemoryCard
              key={item.id}
              item={item}
              index={idx}
              onOpen={setActiveIndex}
              reduced={reduced}
            />
          ))}
        </section>

        {/* ── Final Section Transition ── */}
        <motion.footer
          className="mg-footer"
          initial={reduced ? { opacity: 1 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="mg-footer-rule" aria-hidden="true" />
          <p className="mg-footer-lead">
            And there&apos;s something more I want to tell you...
          </p>
          <motion.button
            type="button"
            className="mg-cta-btn"
            onClick={handleContinue}
            disabled={isLeaving}
            whileHover={!isLeaving ? { y: -2 } : undefined}
            whileTap={!isLeaving ? { scale: 0.97 } : undefined}
          >
            <span>Read my little letter</span>
            <motion.span
              className="mg-cta-arrow"
              aria-hidden="true"
              animate={reduced ? undefined : { x: [0, 4, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ArrowRight size={16} strokeWidth={1.6} />
            </motion.span>
          </motion.button>
        </motion.footer>
      </main>

      {/* ── Full-screen Lightbox ── */}
      <MemoryLightbox
        items={MEMORY_ITEMS}
        activeIndex={activeIndex}
        onClose={() => setActiveIndex(null)}
        onChangeIndex={setActiveIndex}
        reduced={reduced}
      />
    </motion.div>
  )
}
