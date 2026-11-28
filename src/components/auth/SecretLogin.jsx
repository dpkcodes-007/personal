import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { ArrowLeft, Check } from 'lucide-react'
import './SecretLogin.css'

/* ================================================================
   PASSWORD LOGIC
   Extracted as a pure, reusable function.
   Note: This is a personal birthday surprise gate, not secure auth.
================================================================ */
const CORRECT_PASSWORD = '2905'
const PASSWORD_LENGTH = 4

export function checkPassword(digits) {
  return Array.isArray(digits) && digits.join('') === CORRECT_PASSWORD
}

/* ================================================================
   BACKGROUND PETALS
   Deterministic subtle petals that drift down behind the form.
================================================================ */
const BACKGROUND_PETALS = [
  { id: 0, left: '8%',  size: 7,  duration: '12s', delay: '-2s', opacity: 0.32 },
  { id: 1, left: '18%', size: 9,  duration: '15s', delay: '-7s', opacity: 0.28 },
  { id: 2, left: '29%', size: 6,  duration: '11s', delay: '-4s', opacity: 0.36 },
  { id: 3, left: '41%', size: 10, duration: '14s', delay: '-9s', opacity: 0.26 },
  { id: 4, left: '53%', size: 7,  duration: '13s', delay: '-1s', opacity: 0.34 },
  { id: 5, left: '64%', size: 8,  duration: '16s', delay: '-6s', opacity: 0.28 },
  { id: 6, left: '75%', size: 6,  duration: '11.5s', delay: '-8s', opacity: 0.38 },
  { id: 7, left: '86%', size: 9,  duration: '14.5s', delay: '-3s', opacity: 0.30 },
  { id: 8, left: '93%', size: 7,  duration: '12.5s', delay: '-5s', opacity: 0.32 },
]

function BackgroundPetals() {
  return (
    <div className="sl-bg-petals" aria-hidden="true">
      {BACKGROUND_PETALS.map((p) => (
        <div
          key={p.id}
          className="sl-bg-petal"
          style={{
            left:              p.left,
            width:             p.size,
            height:            p.size * 1.6,
            animationDuration: p.duration,
            animationDelay:    p.delay,
            '--petal-opacity': p.opacity,
          }}
        />
      ))}
    </div>
  )
}

/* ================================================================
   DOT INDICATOR
   A single circular password indicator.
================================================================ */
function Dot({ filled, isSuccess }) {
  return (
    <motion.div
      className={`sl-dot${filled ? ' sl-dot--filled' : ''}${isSuccess ? ' sl-dot--success' : ''}`}
      animate={
        filled
          ? { scale: [0.65, 1.16, 1] }
          : { scale: 1 }
      }
      transition={{ type: 'spring', stiffness: 320, damping: 18 }}
    />
  )
}

/* ================================================================
   SUCCESS PETAL
   A tiny petal that scatters from the dot area on correct password.
================================================================ */
function SuccessPetal({ originX, originY, angle, driftX, driftY, rotateEnd, duration, delay, size, color }) {
  return (
    <motion.div
      className="sl-success-petal"
      style={{
        left:            originX,
        top:             originY,
        width:           size,
        height:          size * 1.5,
        backgroundColor: color,
      }}
      initial={{ opacity: 0, scale: 0, x: 0, y: 0, rotate: angle }}
      animate={{
        opacity: [0, 0.9, 0.65, 0],
        scale:   [0, 1,   0.85, 0.5],
        x:       driftX,
        y:       driftY,
        rotate:  rotateEnd,
      }}
      transition={{
        duration,
        delay,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
    />
  )
}

/* ================================================================
   KEYPAD KEY
   A single button on the numeric keypad.
================================================================ */
function Key({ label, icon, variant = 'number', onClick, disabled }) {
  return (
    <motion.button
      type="button"
      className={`sl-key sl-key--${variant}`}
      onClick={onClick}
      disabled={disabled}
      whileTap={!disabled ? { scale: 0.91 } : undefined}
      transition={{ type: 'spring', stiffness: 340, damping: 18 }}
      aria-label={label}
    >
      {icon || label}
    </motion.button>
  )
}

/* ================================================================
   SECRET LOGIN
   The password gate screen.

   Props:
     onSuccess  — called after successful entry + animation
     onBack     — called if user wants to return to the landing screen
================================================================ */
export default function SecretLogin({ onSuccess, onBack }) {
  // 'idle' | 'error' | 'success'
  const [loginState, setLoginState] = useState('idle')
  const [digits,     setDigits]     = useState([])
  const [shakeKey,   setShakeKey]   = useState(0)
  const [errorMsg,   setErrorMsg]   = useState(false)
  const [petals,     setPetals]     = useState([])

  const dotsRef = useRef(null)
  const autoValidateTimerRef = useRef(null)
  const errorResetTimerRef = useRef(null)
  const successTimerRef = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    return () => {
      clearTimeout(autoValidateTimerRef.current)
      clearTimeout(errorResetTimerRef.current)
      clearTimeout(successTimerRef.current)
    }
  }, [])

  /* ── Wrong password ── */
  const handleError = useCallback(() => {
    setLoginState('error')
    setShakeKey((k) => k + 1)
    setErrorMsg(true)

    clearTimeout(errorResetTimerRef.current)
    errorResetTimerRef.current = setTimeout(() => {
      setDigits([])
      setErrorMsg(false)
      setLoginState('idle')
    }, 1800)
  }, [])

  /* ── Correct password ── */
  const handleSuccess = useCallback(() => {
    setLoginState('success')

    if (!reduced) {
      const rect    = dotsRef.current?.getBoundingClientRect()
      const cx      = rect ? rect.left + rect.width  / 2 : window.innerWidth  / 2
      const cy      = rect ? rect.top  + rect.height / 2 : window.innerHeight * 0.38
      const palette = ['#F5C4CF', '#EAB8C5', '#F7D4D9', '#E8B0C0', '#EDBBCA']
      const count   = 22

      setPetals(
        Array.from({ length: count }, (_, i) => {
          const angle    = (i / count) * 360 + (Math.random() - 0.5) * 20
          const distance = 70 + Math.random() * 140
          const rad      = (angle * Math.PI) / 180
          return {
            id:        i,
            originX:   cx,
            originY:   cy,
            angle,
            driftX:    Math.cos(rad) * distance + (Math.random() - 0.5) * 60,
            driftY:    Math.sin(rad) * distance + 40 + Math.random() * 80,
            rotateEnd: angle + 200 + (Math.random() - 0.5) * 120,
            duration:  1.4 + Math.random() * 0.7,
            delay:     0.1 + Math.random() * 0.3,
            size:      6 + Math.random() * 9,
            color:     palette[i % palette.length],
          }
        })
      )
    }

    clearTimeout(successTimerRef.current)
    successTimerRef.current = setTimeout(() => onSuccess?.(), 2600)
  }, [onSuccess, reduced])

  /* ── Validation ── */
  const validate = useCallback((entry) => {
    clearTimeout(autoValidateTimerRef.current)
    if (checkPassword(entry)) {
      handleSuccess()
    } else {
      handleError()
    }
  }, [handleError, handleSuccess])

  /* ── Digit entry ── */
  const handleDigit = useCallback((num) => {
    if (loginState !== 'idle') return
    if (digits.length >= PASSWORD_LENGTH) return

    const next = [...digits, num]
    setDigits(next)

    if (next.length === PASSWORD_LENGTH) {
      clearTimeout(autoValidateTimerRef.current)
      autoValidateTimerRef.current = setTimeout(() => validate(next), 180)
    }
  }, [digits, loginState, validate])

  /* ── Backspace ── */
  const handleBackspace = useCallback(() => {
    if (loginState !== 'idle') return
    clearTimeout(autoValidateTimerRef.current)
    setDigits((d) => d.slice(0, -1))
  }, [loginState])

  /* ── Manual enter ── */
  const handleEnter = useCallback(() => {
    if (loginState !== 'idle') return
    if (digits.length === PASSWORD_LENGTH) {
      validate(digits)
    }
  }, [digits, loginState, validate])

  /* ── Keyboard support for desktop ── */
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (/^[0-9]$/.test(e.key)) {
        handleDigit(e.key)
      } else if (e.key === 'Backspace') {
        handleBackspace()
      } else if (e.key === 'Enter') {
        handleEnter()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleDigit, handleBackspace, handleEnter])

  const isLocked  = loginState !== 'idle'
  const isSuccess = loginState === 'success'

  /* ── Entrance animation variants ── */
  const container = {
    hidden:  { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.12 },
    },
  }

  const item = {
    hidden:  { opacity: 0, y: 18, filter: 'blur(4px)' },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] },
    },
  }

  return (
    <motion.div
      className="sl-root"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      {/* ── Ambient background ── */}
      <div className="sl-bg-glow" aria-hidden="true" />

      {/* ── Soft floral transition wash on success ── */}
      <AnimatePresence>
        {isSuccess && (
          <motion.div
            className="sl-success-wash"
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1.15 }}
            transition={{ duration: 1.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          />
        )}
      </AnimatePresence>

      {/* ── Drifting background petals ── */}
      <BackgroundPetals />

      {/* ── Success petals ── */}
      {petals.map((p) => (
        <SuccessPetal key={p.id} {...p} />
      ))}

      {/* ── Optional back button ── */}
      {onBack && !isSuccess && (
        <motion.button
          type="button"
          className="sl-back-btn"
          onClick={onBack}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          whileTap={{ scale: 0.94 }}
          aria-label="Return to blossom"
        >
          <ArrowLeft size={16} strokeWidth={1.6} />
        </motion.button>
      )}

      {/* ── Main content ── */}
      <motion.div
        className="sl-content"
        variants={container}
        initial="hidden"
        animate="visible"
      >
        {/* ── Heading ── */}
        <motion.div variants={item} className="sl-heading-block">
          <div className="sl-eyebrow">
            <span className="sl-eyebrow-dot" />
            <span>For Roobasree</span>
          </div>
          <h1 className="sl-heading">A little secret...</h1>
          <p className="sl-subheading">
            Only someone special knows the answer.
          </p>
        </motion.div>

        {/* ── Dot indicators ── */}
        <motion.div variants={item}>
          <motion.div
            key={shakeKey}
            ref={dotsRef}
            className="sl-dots"
            role="status"
            aria-label={`${digits.length} of ${PASSWORD_LENGTH} digits entered`}
            animate={
              loginState === 'error'
                ? { x: [0, -11, 11, -9, 9, -5, 5, 0] }
                : { x: 0 }
            }
            transition={{ duration: 0.48, ease: 'easeInOut' }}
          >
            {[0, 1, 2, 3].map((i) => (
              <Dot
                key={i}
                filled={i < digits.length}
                isSuccess={isSuccess}
              />
            ))}
          </motion.div>
        </motion.div>

        {/* ── Error / Success messages ── */}
        <motion.div
          className="sl-message-area"
          variants={item}
        >
          <AnimatePresence mode="wait">
            {loginState === 'error' && errorMsg && (
              <motion.div
                key="error"
                className="sl-error-box"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="sl-error-heading">
                  Oops, my love!{' '}
                  <motion.span
                    className="sl-error-heart"
                    aria-hidden="true"
                    animate={reduced ? undefined : { scale: [1, 1.22, 1], y: [0, -2, 0] }}
                    transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    ♡
                  </motion.span>
                </p>
                <p className="sl-error-msg">
                  That&apos;s not our date... Try once more, sweetheart.
                </p>
              </motion.div>
            )}

            {isSuccess && (
              <motion.div
                key="success"
                className="sl-success-msg"
                initial={{ opacity: 0, scale: 0.85, y: 10 }}
                animate={{ opacity: 1, scale: 1,    y: 0  }}
                transition={{ duration: 0.6, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              >
                <span className="sl-success-script">You made it!</span>
                <p className="sl-success-sub">Welcome, Roobasree.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* ── Keypad ── */}
        <motion.div
          variants={item}
          className="sl-keypad-wrap"
        >
          <AnimatePresence>
            {!isSuccess && (
              <motion.div
                className="sl-keypad"
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.35 }}
              >
                {/* Row 1 */}
                {['1', '2', '3'].map((n) => (
                  <Key key={n} label={n} onClick={() => handleDigit(n)} disabled={isLocked} />
                ))}
                {/* Row 2 */}
                {['4', '5', '6'].map((n) => (
                  <Key key={n} label={n} onClick={() => handleDigit(n)} disabled={isLocked} />
                ))}
                {/* Row 3 */}
                {['7', '8', '9'].map((n) => (
                  <Key key={n} label={n} onClick={() => handleDigit(n)} disabled={isLocked} />
                ))}
                {/* Row 4 */}
                <Key
                  label="Delete"
                  variant="action"
                  onClick={handleBackspace}
                  disabled={isLocked || digits.length === 0}
                  icon={<span className="sl-key-bs">⌫</span>}
                />
                <Key
                  label="0"
                  onClick={() => handleDigit('0')}
                  disabled={isLocked}
                />
                <Key
                  label="Enter"
                  variant="enter"
                  onClick={handleEnter}
                  disabled={isLocked || digits.length !== PASSWORD_LENGTH}
                  icon={<Check size={18} strokeWidth={1.8} />}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
