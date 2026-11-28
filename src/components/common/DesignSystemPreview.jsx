import { motion } from 'motion/react'
import { Heart, Star, Sparkles, Feather } from 'lucide-react'
import styles from './DesignSystemPreview.module.css'

/* ----------------------------------------------------------------
   DESIGN SYSTEM PREVIEW
   A temporary verification screen — NOT part of the final product.
   Tests: typography scale, colour palette, spacing, animations,
   responsive layout, font loading, and decorative utilities.
---------------------------------------------------------------- */

const Section = ({ label, children }) => (
  <section className={styles.section}>
    <div className={styles.sectionLabel}>{label}</div>
    {children}
  </section>
)

const Swatch = ({ name, variable, hex }) => (
  <div className={styles.swatch}>
    <div
      className={styles.swatchColor}
      style={{ background: `var(${variable})` }}
    />
    <div className={styles.swatchName}>{name}</div>
    <div className={styles.swatchHex}>{hex}</div>
  </div>
)

export default function DesignSystemPreview() {
  const fadeUp = {
    hidden:  { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } },
  }

  const stagger = {
    visible: { transition: { staggerChildren: 0.1 } },
  }

  return (
    <div className={styles.root}>

      {/* ── HEADER ─────────────────────────────────────────── */}
      <motion.header
        className={styles.header}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className={styles.headerBadge}>
          <Sparkles size={12} />
          <span>Design System · Stage 1</span>
        </div>
        <h1 className={styles.headerTitle}>For Roobasree</h1>
        <p className={styles.headerSub}>
          Typography · Colours · Spacing · Motion · Foundations
        </p>
      </motion.header>

      <main className={styles.main}>

        {/* ── TYPOGRAPHY ──────────────────────────────────── */}
        <Section label="01 — Typography Scale">
          <motion.div
            className={styles.typoGrid}
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
          >
            {/* Script */}
            <motion.div variants={fadeUp} className={styles.typoRow}>
              <span className={styles.typoLabel}>Allura · Script</span>
              <div className={`text-script ${styles.typoScript}`}>
                Happy Birthday, Roobasree
              </div>
            </motion.div>

            {/* Serif headings */}
            <motion.div variants={fadeUp} className={styles.typoRow}>
              <span className={styles.typoLabel}>Cormorant Garamond · Heading XL</span>
              <h2 className={styles.typoSerifXL}>For the girl I love most.</h2>
            </motion.div>

            <motion.div variants={fadeUp} className={styles.typoRow}>
              <span className={styles.typoLabel}>Cormorant Garamond · Heading L</span>
              <h3 className={styles.typoSerifL}>Every moment with you is a gift.</h3>
            </motion.div>

            <motion.div variants={fadeUp} className={styles.typoRow}>
              <span className={styles.typoLabel}>Cormorant Garamond · Heading M</span>
              <h4 className={styles.typoSerifM}>A thousand little reasons.</h4>
            </motion.div>

            {/* Sans body */}
            <motion.div variants={fadeUp} className={styles.typoRow}>
              <span className={styles.typoLabel}>DM Sans · Body</span>
              <p className={styles.typoBody}>
                This is a birthday you will not forget. I built this just for you —
                every word, every detail, every pixel chosen with love.
              </p>
            </motion.div>

            <motion.div variants={fadeUp} className={styles.typoRow}>
              <span className={styles.typoLabel}>DM Sans · Small / Caption</span>
              <p className={styles.typoSmall}>
                All those small things • The ones that matter • Just for you
              </p>
            </motion.div>

            <motion.div variants={fadeUp} className={styles.typoRow}>
              <span className={styles.typoLabel}>DM Sans · Label / Tag</span>
              <span className={styles.typoLabel2}>For Roobasree · Born November · Chapter One</span>
            </motion.div>
          </motion.div>
        </Section>

        {/* ── COLOUR PALETTE ──────────────────────────────── */}
        <Section label="02 — Colour Palette">
          <motion.div
            className={styles.paletteGrid}
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
          >
            <Swatch name="BG Primary"    variable="--color-bg-primary"    hex="#FFF4F3" />
            <Swatch name="BG Secondary"  variable="--color-bg-secondary"  hex="#FCE8E8" />
            <Swatch name="Warm Ivory"    variable="--color-bg-warm-ivory"  hex="#FFFAF5" />
            <Swatch name="White"         variable="--color-white"          hex="#FFFFFF" />
            <Swatch name="Blush Soft"    variable="--color-blush-soft"     hex="#F5D6D8" />
            <Swatch name="Blush Mid"     variable="--color-blush-mid"      hex="#EDBBBD" />
            <Swatch name="Rose"          variable="--color-rose"           hex="#D994A0" />
            <Swatch name="Rose Deep"     variable="--color-rose-deep"      hex="#A65F70" />
            <Swatch name="Rose Muted"    variable="--color-rose-muted"     hex="#C4859A" />
            <Swatch name="Text Primary"  variable="--color-text-primary"   hex="#49383B" />
            <Swatch name="Text Muted"    variable="--color-text-muted"     hex="#987C80" />
            <Swatch name="Text Faint"    variable="--color-text-faint"     hex="#C4AAAD" />
          </motion.div>
        </Section>

        {/* ── MOTION TOKENS ───────────────────────────────── */}
        <Section label="03 — Motion & Interaction">
          <motion.div
            className={styles.motionGrid}
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
          >
            <motion.div variants={fadeUp} className={styles.motionCard} whileHover={{ y: -4, boxShadow: 'var(--shadow-lg)' }} transition={{ duration: 0.3 }}>
              <Heart size={20} style={{ color: 'var(--color-rose)' }} />
              <span>Hover lift</span>
            </motion.div>

            <motion.div variants={fadeUp} className={styles.motionCard} whileHover={{ scale: 1.03 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
              <Star size={20} style={{ color: 'var(--color-rose-deep)' }} />
              <span>Spring scale</span>
            </motion.div>

            <motion.div
              variants={fadeUp}
              className={`${styles.motionCard} anim-float`}
            >
              <Feather size={20} style={{ color: 'var(--color-rose-muted)' }} />
              <span>CSS float</span>
            </motion.div>

            <motion.div variants={fadeUp} className={styles.motionCard} whileHover={{ rotate: 2 }} transition={{ duration: 0.2 }}>
              <Sparkles size={20} style={{ color: 'var(--color-rose)' }} />
              <span>Tilt rotate</span>
            </motion.div>
          </motion.div>
        </Section>

        {/* ── COMPONENTS PREVIEW ──────────────────────────── */}
        <Section label="04 — Component Primitives">
          <motion.div
            className={styles.componentGrid}
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
          >
            {/* Buttons */}
            <motion.div variants={fadeUp} className={styles.componentRow}>
              <span className={styles.typoLabel}>Buttons</span>
              <div className={styles.buttonRow}>
                <button className={styles.btnPrimary}>Open your gift</button>
                <button className={styles.btnSecondary}>Keep reading</button>
                <button className={styles.btnGhost}>Not yet</button>
              </div>
            </motion.div>

            {/* Card */}
            <motion.div variants={fadeUp} className={`${styles.componentRow} card`}>
              <span className={styles.typoLabel}>Card · Default</span>
              <div className={styles.cardInner}>
                <div className={`text-script ${styles.cardScript}`}>For you, always.</div>
                <p style={{ fontSize: 'var(--fs-sm)', color: 'var(--color-text-muted)', lineHeight: 'var(--lh-relaxed)' }}>
                  A space for all the things I never said out loud, and the ones I say every day.
                </p>
              </div>
            </motion.div>

            {/* Decorative rule */}
            <motion.div variants={fadeUp} className={styles.componentRow}>
              <span className={styles.typoLabel}>Decorative Rule</span>
              <div className="decorative-rule">
                <span style={{ fontSize: 'var(--fs-xs)', letterSpacing: 'var(--ls-widest)', color: 'var(--color-text-faint)', fontFamily: 'var(--font-sans)', textTransform: 'uppercase' }}>
                  With love
                </span>
              </div>
            </motion.div>

            {/* Tags / badges */}
            <motion.div variants={fadeUp} className={styles.componentRow}>
              <span className={styles.typoLabel}>Tags & Badges</span>
              <div className={styles.tagRow}>
                <span className={styles.tag}>Birthday</span>
                <span className={styles.tagRose}>For Roobasree</span>
                <span className={styles.tagOutline}>Chapter One</span>
              </div>
            </motion.div>
          </motion.div>
        </Section>

        {/* ── SHADOWS ─────────────────────────────────────── */}
        <Section label="05 — Shadows & Depth">
          <motion.div
            className={styles.shadowGrid}
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
          >
            {['sm', 'md', 'lg', 'xl'].map((size, i) => (
              <motion.div
                key={size}
                variants={fadeUp}
                className={styles.shadowCard}
                style={{ boxShadow: `var(--shadow-${size})` }}
              >
                <span className={styles.shadowLabel}>shadow-{size}</span>
              </motion.div>
            ))}
          </motion.div>
        </Section>

      </main>

      {/* ── FOOTER ──────────────────────────────────────────── */}
      <footer className={styles.footer}>
        <div className={`text-script ${styles.footerScript}`}>For Roobasree</div>
        <p className={styles.footerNote}>Design System verified · Stage 1 complete · Ready for next chapter</p>
      </footer>

    </div>
  )
}
