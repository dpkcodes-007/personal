import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import './FlowerReveal.css'

/* ================================================================
   AMBIENT FLOATING PETALS
   Deterministic soft petals drifting gently across the screen.
================================================================ */
const AMBIENT_PETALS = [
  { id: 0,  left: '6%',  size: 7,  duration: '13s',   delay: '-2s',  opacity: 0.34, drift: 26 },
  { id: 1,  left: '16%', size: 9,  duration: '16s',   delay: '-7s',  opacity: 0.26, drift: -22 },
  { id: 2,  left: '27%', size: 6,  duration: '12s',   delay: '-4s',  opacity: 0.38, drift: 18 },
  { id: 3,  left: '38%', size: 10, duration: '15s',   delay: '-9s',  opacity: 0.24, drift: -28 },
  { id: 4,  left: '52%', size: 7,  duration: '13.5s', delay: '-1s',  opacity: 0.32, drift: 24 },
  { id: 5,  left: '64%', size: 8,  duration: '17s',   delay: '-6s',  opacity: 0.28, drift: -18 },
  { id: 6,  left: '76%', size: 6,  duration: '11.5s', delay: '-8s',  opacity: 0.36, drift: 20 },
  { id: 7,  left: '87%', size: 9,  duration: '14.5s', delay: '-3s',  opacity: 0.30, drift: -24 },
  { id: 8,  left: '94%', size: 7,  duration: '12.5s', delay: '-5s',  opacity: 0.30, drift: 16 },
]

function FloatingPetals() {
  return (
    <div className="fr-bg-petals" aria-hidden="true">
      {AMBIENT_PETALS.map((p) => (
        <div
          key={p.id}
          className="fr-bg-petal"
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
   TRANSITION PETAL BURST
   Subtle flower-petal transition when "There's more waiting for you"
   is clicked.
================================================================ */
function TransitionPetal({ originX, originY, angle, driftX, driftY, rotateEnd, duration, delay, size, color }) {
  return (
    <motion.div
      className="fr-tx-petal"
      style={{
        left:            originX,
        top:             originY,
        width:           size,
        height:          size * 1.5,
        backgroundColor: color,
      }}
      initial={{ opacity: 0, scale: 0, x: 0, y: 0, rotate: angle }}
      animate={{
        opacity: [0, 0.88, 0.6, 0],
        scale:   [0, 1,    0.85, 0.55],
        x:       driftX,
        y:       driftY,
        rotate:  rotateEnd,
      }}
      transition={{
        duration,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    />
  )
}

/* ================================================================
   BOTANICAL SVG SUB-COMPONENTS
   Layered organic paths, multi-stop gradients, and natural muted
   greens for a cohesive painterly bouquet.
================================================================ */

function FoliageLeaf({ d, veinD, fill = 'url(#fr-leaf-sage)', delay = 0, origin = '210px 320px', reduced }) {
  return (
    <motion.g
      style={{ transformOrigin: origin }}
      initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.55 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      <path d={d} fill={fill} />
      {veinD && (
        <path
          d={veinD}
          fill="none"
          stroke="#5E7863"
          strokeWidth="0.9"
          strokeOpacity="0.45"
          strokeLinecap="round"
        />
      )}
    </motion.g>
  )
}

function PinkTulip({ cx, cy, scale = 1, rotate = 0, delay = 0, reduced }) {
  return (
    <g transform={`translate(${cx}, ${cy}) rotate(${rotate})`}>
      <motion.g
        style={{ transformOrigin: '0px 26px' }}
        initial={reduced ? { opacity: 1, scale } : { opacity: 0, scale: scale * 0.45, y: 12 }}
        animate={{ opacity: 1, scale, y: 0 }}
        transition={{ duration: 1.05, delay, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Back center petal */}
        <path
          d="M 0 -38 C 14 -34, 18 -14, 0 8 C -18 -14, -14 -34, 0 -38 Z"
          fill="url(#fr-tulip-deep)"
        />
        {/* Left cupped petal */}
        <path
          d="M -2 10 C -22 4, -26 -22, -11 -35 C -3 -26, -1 -8, -2 10 Z"
          fill="url(#fr-tulip-light)"
        />
        {/* Right cupped petal */}
        <path
          d="M 2 10 C 22 4, 26 -22, 11 -35 C 3 -26, 1 -8, 2 10 Z"
          fill="url(#fr-tulip-mid)"
        />
        {/* Front overlapping petal */}
        <path
          d="M 0 12 C -15 8, -16 -14, -4 -28 C 0 -22, 0 -22, 4 -28 C 16 -14, 15 8, 0 12 Z"
          fill="url(#fr-tulip-front)"
        />
        {/* Subtle petal rim highlight */}
        <path
          d="M -9 -24 C -4 -28, 4 -28, 9 -24"
          fill="none"
          stroke="#FFF8F9"
          strokeWidth="1"
          strokeOpacity="0.55"
          strokeLinecap="round"
        />
      </motion.g>
    </g>
  )
}

function PinkRose({ cx, cy, scale = 1, rotate = 0, delay = 0, reduced }) {
  return (
    <g transform={`translate(${cx}, ${cy}) rotate(${rotate})`}>
      <motion.g
        style={{ transformOrigin: '0px 0px' }}
        initial={reduced ? { opacity: 1, scale } : { opacity: 0, scale: scale * 0.28 }}
        animate={{ opacity: 1, scale }}
        transition={{ duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Outer petals ring */}
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <path
            key={a}
            transform={`rotate(${a})`}
            d="M 0 -4 C 18 -14, 24 -30, 0 -34 C -24 -30, -18 -14, 0 -4 Z"
            fill="url(#fr-rose-outer)"
          />
        ))}
        {/* Mid petals ring */}
        {[30, 102, 174, 246, 318].map((a) => (
          <path
            key={a}
            transform={`rotate(${a})`}
            d="M 0 -2 C 13 -10, 17 -22, 0 -25 C -17 -22, -13 -10, 0 -2 Z"
            fill="url(#fr-rose-mid)"
          />
        ))}
        {/* Inner spiral petals */}
        {[15, 105, 195, 285].map((a) => (
          <path
            key={a}
            transform={`rotate(${a})`}
            d="M 0 0 C 9 -6, 11 -14, 0 -16 C -11 -14, -9 -6, 0 0 Z"
            fill="url(#fr-rose-inner)"
          />
        ))}
        {/* Velvet rose heart */}
        <circle cx="0" cy="0" r="6.5" fill="url(#fr-rose-core)" />
        <path
          d="M -3.5 -1 C -2 -4, 3 -4, 4 -0.5 C 4 2.5, -1 4, -3 1.5"
          fill="none"
          stroke="#FBEAEF"
          strokeWidth="0.9"
          strokeOpacity="0.65"
          strokeLinecap="round"
        />
      </motion.g>
    </g>
  )
}

function WhiteBlossom({ cx, cy, scale = 1, rotate = 0, delay = 0, reduced }) {
  return (
    <g transform={`translate(${cx}, ${cy}) rotate(${rotate})`}>
      <motion.g
        style={{ transformOrigin: '0px 0px' }}
        initial={reduced ? { opacity: 1, scale } : { opacity: 0, scale: scale * 0.35 }}
        animate={{ opacity: 1, scale }}
        transition={{ duration: 0.95, delay, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Back ivory petals */}
        {[0, 72, 144, 216, 288].map((a) => (
          <path
            key={a}
            transform={`rotate(${a})`}
            d="M 0 -2 C 11 -10, 13 -24, 0 -27 C -13 -24, -11 -10, 0 -2 Z"
            fill="url(#fr-white-petal)"
          />
        ))}
        {/* Offset inner ivory petals */}
        {[36, 108, 180, 252, 324].map((a) => (
          <path
            key={a}
            transform={`rotate(${a})`}
            d="M 0 -1 C 8 -8, 9 -18, 0 -20 C -9 -18, -8 -8, 0 -1 Z"
            fill="#FFFFFF"
            fillOpacity="0.88"
          />
        ))}
        {/* Soft warm golden-ivory center */}
        <circle cx="0" cy="0" r="5.5" fill="url(#fr-white-center)" />
        {[0, 60, 120, 180, 240, 300].map((a) => {
          const rad = (a * Math.PI) / 180
          return (
            <circle
              key={a}
              cx={Math.cos(rad) * 3.8}
              cy={Math.sin(rad) * 3.8}
              r="1"
              fill="#D4A676"
              opacity="0.7"
            />
          )
        })}
      </motion.g>
    </g>
  )
}

function BabysBreathSprig({ x1, y1, x2, y2, buds, delay = 0, reduced }) {
  return (
    <motion.g
      initial={reduced ? { opacity: 1 } : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.9, delay, ease: 'easeOut' }}
    >
      <path
        d={`M ${x1} ${y1} Q ${(x1 + x2) / 2 - 6} ${(y1 + y2) / 2} ${x2} ${y2}`}
        fill="none"
        stroke="#8EA892"
        strokeWidth="1.15"
        strokeLinecap="round"
        opacity="0.75"
      />
      {buds.map((b, idx) => (
        <g key={idx} transform={`translate(${b.x}, ${b.y})`}>
          {b.stemFrom && (
            <line
              x1={b.stemFrom[0] - b.x}
              y1={b.stemFrom[1] - b.y}
              x2="0"
              y2="0"
              stroke="#97B19B"
              strokeWidth="0.9"
              opacity="0.7"
            />
          )}
          <circle cx="0" cy="0" r={b.r * 1.45} fill="#FFFDFB" opacity="0.45" />
          {[0, 72, 144, 216, 288].map((a) => {
            const rad = (a * Math.PI) / 180
            return (
              <circle
                key={a}
                cx={Math.cos(rad) * (b.r * 0.55)}
                cy={Math.sin(rad) * (b.r * 0.55)}
                r={b.r * 0.52}
                fill="#FFFFFF"
              />
            )
          })}
          <circle cx="0" cy="0" r={b.r * 0.32} fill="#F2D7A8" />
        </g>
      ))}
    </motion.g>
  )
}

/* ================================================================
   BOUQUET ARRANGEMENT
   Orchestrates the staged bloom sequence:
   1. First bloom: central pink rose (0.45s)
   2. Flower growth: surrounding tulips, roses & white blossoms (0.95s–1.85s)
   3. Bouquet reveal: foliage, stems, baby's breath & silk ribbon (1.6s–2.3s)
   4. Final composition: gentle breathing sway
================================================================ */
function BouquetArrangement({ reduced }) {
  return (
    <motion.div
      className="fr-bouquet-wrap"
      animate={
        reduced
          ? undefined
          : {
              y: [0, -4, 0],
              rotate: [-0.4, 0.4, -0.4],
            }
      }
      transition={{
        duration: 6.5,
        repeat: Infinity,
        ease: 'easeInOut',
        delay: 2.6,
      }}
    >
      <svg
        viewBox="0 0 420 460"
        className="fr-bouquet-svg"
        role="img"
        aria-label="A romantic bouquet of pink tulips, pink roses, white flowers, baby's breath, and muted green leaves"
      >
        <defs>
          {/* Soft drop shadow for floral depth */}
          <filter id="fr-soft-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="6" stdDeviation="8" floodColor="#A65F70" floodOpacity="0.14" />
          </filter>

          {/* Subtle ambient halo behind the bouquet */}
          <radialGradient id="fr-bouquet-halo" cx="50%" cy="46%" r="50%">
            <stop offset="0%" stopColor="#FCE8E8" stopOpacity="0.85" />
            <stop offset="60%" stopColor="#F5D6D8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FFF4F3" stopOpacity="0" />
          </radialGradient>

          {/* Muted natural green foliage gradients */}
          <linearGradient id="fr-leaf-sage" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#9AB39D" />
            <stop offset="60%" stopColor="#7D9982" />
            <stop offset="100%" stopColor="#637D68" />
          </linearGradient>
          <linearGradient id="fr-leaf-eucalyptus" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#728D78" />
            <stop offset="100%" stopColor="#A7BFA9" />
          </linearGradient>

          {/* Pink Tulip gradients */}
          <linearGradient id="fr-tulip-deep" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#DF9AA9" />
            <stop offset="100%" stopColor="#B86B7D" />
          </linearGradient>
          <linearGradient id="fr-tulip-light" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FADCE3" />
            <stop offset="65%" stopColor="#E9A8B7" />
            <stop offset="100%" stopColor="#CD8193" />
          </linearGradient>
          <linearGradient id="fr-tulip-mid" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F6CFD8" />
            <stop offset="65%" stopColor="#DF97A8" />
            <stop offset="100%" stopColor="#C17486" />
          </linearGradient>
          <linearGradient id="fr-tulip-front" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FDEAF0" />
            <stop offset="45%" stopColor="#F1B8C5" />
            <stop offset="100%" stopColor="#CE8294" />
          </linearGradient>

          {/* Pink Rose gradients */}
          <radialGradient id="fr-rose-outer" cx="50%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FCE7EC" />
            <stop offset="65%" stopColor="#EDB9C6" />
            <stop offset="100%" stopColor="#D78E9F" />
          </radialGradient>
          <radialGradient id="fr-rose-mid" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#F8D2DC" />
            <stop offset="70%" stopColor="#DE97A8" />
            <stop offset="100%" stopColor="#C07285" />
          </radialGradient>
          <radialGradient id="fr-rose-inner" cx="45%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#ECA8B8" />
            <stop offset="100%" stopColor="#B46578" />
          </radialGradient>
          <radialGradient id="fr-rose-core" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#C9798C" />
            <stop offset="100%" stopColor="#9A5163" />
          </radialGradient>

          {/* Soft White Blossom gradients */}
          <radialGradient id="fr-white-petal" cx="50%" cy="35%" r="68%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="70%" stopColor="#FFF8F4" />
            <stop offset="100%" stopColor="#F4E2E0" />
          </radialGradient>
          <radialGradient id="fr-white-center" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FBE6B7" />
            <stop offset="100%" stopColor="#DFAD72" />
          </radialGradient>

          {/* Silk ribbon gradient */}
          <linearGradient id="fr-ribbon" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F9E3E5" />
            <stop offset="50%" stopColor="#EABEC4" />
            <stop offset="100%" stopColor="#D89CA7" />
          </linearGradient>
        </defs>

        {/* Soft ambient halo behind bouquet */}
        <circle cx="210" cy="200" r="185" fill="url(#fr-bouquet-halo)" />

        {/* ── Stems (gathered toward the ribbon tie at 210, 325) ── */}
        <motion.g
          initial={reduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 1.35 }}
        >
          {/* Left stems */}
          <path d="M 118 168 Q 165 250 206 382" fill="none" stroke="#7A947E" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M 148 118 Q 182 225 209 385" fill="none" stroke="#6E8872" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M 170 212 Q 192 278 208 380" fill="none" stroke="#859F89" strokeWidth="3.8" strokeLinecap="round" />
          {/* Center stem */}
          <path d="M 210 175 Q 210 280 210 390" fill="none" stroke="#67816B" strokeWidth="5" strokeLinecap="round" />
          {/* Right stems */}
          <path d="M 272 118 Q 238 225 211 385" fill="none" stroke="#758F79" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M 302 168 Q 255 250 214 382" fill="none" stroke="#809B84" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M 252 212 Q 228 278 212 380" fill="none" stroke="#8CA690" strokeWidth="3.8" strokeLinecap="round" />
        </motion.g>

        {/* ── Back Foliage & Tulip Leaves ── */}
        <g filter="url(#fr-soft-shadow)">
          <FoliageLeaf
            d="M 188 300 C 125 268, 78 202, 82 146 C 118 184, 158 242, 195 294 Z"
            veinD="M 188 294 Q 130 228 86 154"
            fill="url(#fr-leaf-eucalyptus)"
            delay={1.45}
            origin="190px 298px"
            reduced={reduced}
          />
          <FoliageLeaf
            d="M 232 300 C 295 268, 342 202, 338 146 C 302 184, 262 242, 225 294 Z"
            veinD="M 232 294 Q 290 228 334 154"
            fill="url(#fr-leaf-eucalyptus)"
            delay={1.5}
            origin="230px 298px"
            reduced={reduced}
          />
          <FoliageLeaf
            d="M 196 278 C 148 226, 132 138, 152 84 C 174 134, 192 206, 202 272 Z"
            veinD="M 198 272 Q 168 182 153 94"
            fill="url(#fr-leaf-sage)"
            delay={1.55}
            origin="200px 278px"
            reduced={reduced}
          />
          <FoliageLeaf
            d="M 224 278 C 272 226, 288 138, 268 84 C 246 134, 228 206, 218 272 Z"
            veinD="M 222 272 Q 252 182 267 94"
            fill="url(#fr-leaf-sage)"
            delay={1.6}
            origin="220px 278px"
            reduced={reduced}
          />
          <FoliageLeaf
            d="M 176 296 C 110 294, 62 262, 54 224 C 98 232, 144 256, 182 288 Z"
            veinD="M 176 292 Q 116 262 62 228"
            fill="url(#fr-leaf-sage)"
            delay={1.65}
            origin="180px 294px"
            reduced={reduced}
          />
          <FoliageLeaf
            d="M 244 296 C 310 294, 358 262, 366 224 C 322 232, 276 256, 238 288 Z"
            veinD="M 244 292 Q 304 262 358 228"
            fill="url(#fr-leaf-sage)"
            delay={1.7}
            origin="240px 294px"
            reduced={reduced}
          />
        </g>

        {/* ── Baby's Breath Sprigs (delicate airy white accents) ── */}
        <BabysBreathSprig
          x1={172} y1={210} x2={106} y2={112}
          delay={1.8}
          reduced={reduced}
          buds={[
            { x: 106, y: 112, r: 4.5 },
            { x: 122, y: 126, r: 4, stemFrom: [134, 146] },
            { x: 96,  y: 134, r: 3.8, stemFrom: [118, 140] },
            { x: 136, y: 106, r: 3.6, stemFrom: [130, 128] },
          ]}
        />
        <BabysBreathSprig
          x1={248} y1={210} x2={314} y2={112}
          delay={1.85}
          reduced={reduced}
          buds={[
            { x: 314, y: 112, r: 4.5 },
            { x: 298, y: 126, r: 4, stemFrom: [286, 146] },
            { x: 324, y: 134, r: 3.8, stemFrom: [302, 140] },
            { x: 284, y: 106, r: 3.6, stemFrom: [290, 128] },
          ]}
        />
        <BabysBreathSprig
          x1={210} y1={165} x2={210} y2={76}
          delay={1.9}
          reduced={reduced}
          buds={[
            { x: 210, y: 76,  r: 4.6 },
            { x: 194, y: 92,  r: 3.8, stemFrom: [210, 106] },
            { x: 226, y: 92,  r: 3.8, stemFrom: [210, 106] },
            { x: 202, y: 110, r: 3.4, stemFrom: [210, 124] },
          ]}
        />

        {/* ── Main Floral Composition ── */}
        <g filter="url(#fr-soft-shadow)">
          {/* Upper Pink Tulips */}
          <PinkTulip cx={154} cy={126} scale={0.96} rotate={-16} delay={0.95} reduced={reduced} />
          <PinkTulip cx={266} cy={126} scale={0.96} rotate={16}  delay={1.05} reduced={reduced} />
          <PinkTulip cx={210} cy={104} scale={1.04} rotate={0}   delay={1.15} reduced={reduced} />

          {/* Soft White Blossoms */}
          <WhiteBlossom cx={116} cy={176} scale={0.96} rotate={-12} delay={1.25} reduced={reduced} />
          <WhiteBlossom cx={304} cy={176} scale={0.96} rotate={14}  delay={1.32} reduced={reduced} />
          <WhiteBlossom cx={182} cy={236} scale={0.86} rotate={-8}  delay={1.48} reduced={reduced} />
          <WhiteBlossom cx={242} cy={236} scale={0.86} rotate={10}  delay={1.54} reduced={reduced} />

          {/* Secondary Delicate Pink Roses */}
          <PinkRose cx={146} cy={224} scale={0.88} rotate={-10} delay={1.38} reduced={reduced} />
          <PinkRose cx={274} cy={224} scale={0.88} rotate={12}  delay={1.42} reduced={reduced} />

          {/* FIRST BLOOM: Central Hero Pink Rose */}
          <PinkRose cx={210} cy={176} scale={1.18} rotate={0} delay={0.42} reduced={reduced} />
        </g>

        {/* ── Silk Ribbon & Bow around stems ── */}
        <motion.g
          style={{ transformOrigin: '210px 322px' }}
          initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, delay: 1.95, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Flowing ribbon tails */}
          <path
            d="M 206 326 Q 186 364 174 398 L 185 392 L 194 402 Q 200 364 210 328 Z"
            fill="url(#fr-ribbon)"
          />
          <path
            d="M 214 326 Q 234 364 246 398 L 235 392 L 226 402 Q 220 364 210 328 Z"
            fill="url(#fr-ribbon)"
          />
          {/* Wrap band */}
          <rect x="195" y="314" width="30" height="14" rx="5" fill="#DF9FA9" />
          {/* Left bow loop */}
          <path
            d="M 205 321 C 174 300, 162 324, 184 334 C 194 338, 203 328, 206 322 Z"
            fill="url(#fr-ribbon)"
          />
          {/* Right bow loop */}
          <path
            d="M 215 321 C 246 300, 258 324, 236 334 C 226 338, 217 328, 214 322 Z"
            fill="url(#fr-ribbon)"
          />
          {/* Center knot */}
          <ellipse cx="210" cy="321" rx="7" ry="6" fill="#E8B2BC" stroke="#D18F9B" strokeWidth="0.7" />
        </motion.g>
      </svg>
    </motion.div>
  )
}

/* ================================================================
   FLOWER REVEAL
   Step 4: The Magical Flower Reveal screen.

   Props:
     onContinue — called after the petal transition when CTA is tapped
================================================================ */
export default function FlowerReveal({ onContinue }) {
  const [isLeaving, setIsLeaving] = useState(false)
  const [txPetals,  setTxPetals]  = useState([])
  const btnRef = useRef(null)
  const continueTimerRef = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    return () => clearTimeout(continueTimerRef.current)
  }, [])

  const handleContinue = useCallback(() => {
    if (isLeaving) return
    setIsLeaving(true)

    if (!reduced) {
      const rect = btnRef.current?.getBoundingClientRect()
      const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2
      const cy = rect ? rect.top + rect.height / 2 : window.innerHeight * 0.85
      const palette = ['#F5C4CF', '#EAB8C5', '#F7D4D9', '#E8B0C0', '#FFFAF5']
      const count = 18

      setTxPetals(
        Array.from({ length: count }, (_, i) => {
          const angle = (i / count) * 360 + (Math.random() - 0.5) * 18
          const distance = 60 + Math.random() * 140
          const rad = (angle * Math.PI) / 180
          return {
            id:        i,
            originX:   cx,
            originY:   cy,
            angle,
            driftX:    Math.cos(rad) * distance + (Math.random() - 0.5) * 40,
            driftY:    Math.sin(rad) * distance - 20 - Math.random() * 60,
            rotateEnd: angle + 180 + (Math.random() - 0.5) * 100,
            duration:  1.1 + Math.random() * 0.5,
            delay:     Math.random() * 0.15,
            size:      6 + Math.random() * 7,
            color:     palette[i % palette.length],
          }
        })
      )
    }

    clearTimeout(continueTimerRef.current)
    continueTimerRef.current = setTimeout(() => {
      onContinue?.()
    }, reduced ? 200 : 850)
  }, [isLeaving, onContinue, reduced])

  return (
    <motion.div
      className="fr-root"
      initial={{ opacity: 0 }}
      animate={{ opacity: isLeaving ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: isLeaving ? 0.75 : 0.8, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Ambient lighting & subtle paper texture */}
      <div className="fr-bg-glow" aria-hidden="true" />
      <FloatingPetals />

      {/* Transition petals on continue */}
      {txPetals.map((p) => (
        <TransitionPetal key={p.id} {...p} />
      ))}

      <main className="fr-stage">
        {/* Bouquet visual */}
        <section className="fr-bouquet-section" aria-label="Birthday flower bouquet">
          <BouquetArrangement reduced={reduced} />
        </section>

        {/* Editorial text & action */}
        <section className="fr-copy-section">
          <motion.span
            className="fr-script-accent"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 2.15, ease: [0.16, 1, 0.3, 1] }}
          >
            For Roobasree
          </motion.span>

          <motion.h1
            className="fr-heading"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 14, filter: 'blur(3px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.85, delay: 2.3, ease: [0.16, 1, 0.3, 1] }}
          >
            Just a little something for you...
          </motion.h1>

          <motion.p
            className="fr-subheading"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 2.5, ease: [0.16, 1, 0.3, 1] }}
          >
            Because you deserve all the beautiful things in this world.
          </motion.p>

          <motion.div
            className="fr-cta-wrap"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 2.75, ease: [0.16, 1, 0.3, 1] }}
          >
            <motion.button
              ref={btnRef}
              type="button"
              className="fr-cta-btn"
              onClick={handleContinue}
              disabled={isLeaving}
              whileHover={!isLeaving ? { y: -2 } : undefined}
              whileTap={!isLeaving ? { scale: 0.97 } : undefined}
            >
              <span>There&apos;s more waiting for you</span>
              <motion.span
                className="fr-cta-arrow"
                aria-hidden="true"
                animate={reduced ? undefined : { x: [0, 4, 0] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              >
                <ArrowRight size={16} strokeWidth={1.6} />
              </motion.span>
            </motion.button>
          </motion.div>
        </section>
      </main>
    </motion.div>
  )
}
