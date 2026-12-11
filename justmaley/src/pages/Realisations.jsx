import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLocale } from '../i18n.jsx'
import { SEO_PAGES } from '../data/seo.js'
import { EMAIL, WHATSAPP_URL } from '../data/contact.js'
import { MONTAGES, LOGOS, AFFICHES, SITES } from '../data/realisations.js'
import StudioNav from '../components/StudioNav.jsx'
import StudioFooter from '../components/StudioFooter.jsx'
import Seo from '../components/Seo.jsx'
import { VideoFrame, PosterMockup, LogoTile } from '../components/realisations/frames.jsx'

// Réalisations — les vrais travaux graphiques du studio, posés sur des mockups.
//
// Deux familles : les identités (logos) et le print (affiches). Chaque visuel
// est un vrai asset, jamais un contenu recomposé. La page reste volontairement
// sobre : ce sont les pièces qui parlent, pas la mise en scène.

const THEME = {
  slug: 'realisations',
  n: '—',
  name: 'Réalisations',
  theme: 'dark',
  bg: '#0A0A0A',
  fg: '#E3E7D3',
  muted: 'rgba(227,231,211,0.62)',
  hair: 'rgba(227,231,211,0.14)',
  logo: '/logo-wt.svg',
  fr: { tag: 'les preuves' },
  en: { tag: 'the proof' },
}

const STR = {
  fr: {
    eyebrow: 'travaux choisis',
    h1a: 'Du montage,',
    h1b: 'du design.',
    sub: "Un aperçu de ce que je produis pour de vrais clients : des vidéos montées et animées, des identités, des affiches, et les sites web & apps qui vont avec. Le travail réel, pas des maquettes génériques.",
    montagesTitle: 'Montage & motion',
    logosTitle: 'Identités & logos',
    affichesTitle: 'Affiches & print',
    sitesTitle: 'Projets web & apps',
    ctaTitle: 'Tu veux du contenu qui ressemble à ça ?',
    ctaSub: "Une vidéo, un logo, une affiche, une charte complète. Dis-moi ce qu'il te faut, je te réponds sous 24h.",
  },
  en: {
    eyebrow: 'selected work',
    h1a: 'Editing,',
    h1b: 'design.',
    sub: "A look at what I produce for real clients: edited and animated videos, identities, posters, and the web apps that go with them. Real work, not generic mockups.",
    montagesTitle: 'Editing & motion',
    logosTitle: 'Identities & logos',
    affichesTitle: 'Posters & print',
    sitesTitle: 'Web & apps',
    ctaTitle: 'Want content that looks like this?',
    ctaSub: "A video, a logo, a poster, a full brand kit. Tell me what you need, I'll reply within 24h.",
  },
}

function SectionTitle({ children, index }) {
  return (
    <div className="flex items-center gap-3 mb-10 md:mb-12">
      <span className="font-black" style={{ fontFamily: 'var(--font-cool)', fontSize: '0.9rem', color: 'rgba(227,231,211,0.4)' }}>
        {index}
      </span>
      <h2 className="tracking-tight" style={{ fontFamily: 'var(--font-cool)', fontSize: 'clamp(1.5rem, 3.2vw, 2.3rem)', fontWeight: 700 }}>
        {children}
      </h2>
      <span className="flex-1 h-px ml-3" style={{ background: 'rgba(227,231,211,0.12)' }} />
    </div>
  )
}

export default function Realisations() {
  const { lang } = useLocale()
  const s = STR[lang] || STR.fr

  // Lecteur agrandi : clic sur une vidéo, une affiche ou un carrousel → ouverture
  // plein écran. Vidéo = son + contrôles ; carrousel = slides défilables (flèches
  // ou clavier). Esc ou clic sur le fond pour fermer ; scroll de page bloqué.
  const [active, setActive] = useState(null)
  const [gi, setGi] = useState(0)
  const open = (item) => {
    setGi(0)
    setActive(item)
  }

  useEffect(() => {
    if (!active) return
    const n = active.slides ? active.slides.length : 0
    const onKey = (e) => {
      if (e.key === 'Escape') setActive(null)
      if (n && e.key === 'ArrowRight') setGi((g) => (g + 1) % n)
      if (n && e.key === 'ArrowLeft') setGi((g) => (g - 1 + n) % n)
    }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [active])

  return (
    <div style={{ background: THEME.bg, color: THEME.fg }} className="min-h-screen">
      <Seo page={SEO_PAGES.realisations} />
      <StudioNav offer={THEME} />

      <main>
        {/* ---------- HERO ---------- */}
        <section className="px-6 md:px-10 pt-32 md:pt-40 pb-12 md:pb-16">
          <div className="mx-auto" style={{ maxWidth: '1080px' }}>
            <div className="flex items-center gap-3 text-sm mb-6">
              <span className="w-10 h-px" style={{ background: THEME.hair }} />
              <span className="lowercase tracking-wide" style={{ color: THEME.muted }}>{s.eyebrow}</span>
            </div>
            <h1
              className="tracking-tight"
              style={{ fontFamily: 'var(--font-cool)', fontSize: 'clamp(2.2rem, 5.4vw, 4rem)', lineHeight: 1.0, fontWeight: 800, letterSpacing: '-0.02em' }}
            >
              <motion.span className="block" initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
                {s.h1a}
              </motion.span>
              <motion.span className="block" style={{ opacity: 0.45 }} initial={{ opacity: 0, y: 26 }} animate={{ opacity: 0.45, y: 0 }} transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}>
                {s.h1b}
              </motion.span>
            </h1>
            <p className="mt-7 text-base leading-relaxed" style={{ color: THEME.muted, maxWidth: '58ch' }}>{s.sub}</p>
          </div>
        </section>

        {/* ---------- MONTAGES (vidéo) ---------- */}
        <section className="px-6 md:px-10 py-16 md:py-24" style={{ borderTop: `1px solid ${THEME.hair}` }}>
          <div className="mx-auto" style={{ maxWidth: '1080px' }}>
            <SectionTitle index="01">{s.montagesTitle}</SectionTitle>
            <div className="grid gap-6 sm:gap-7 sm:grid-cols-2 lg:grid-cols-3 items-start">
              {MONTAGES.map((m, i) => {
                const t = m[lang] || m.fr
                return (
                  <motion.figure
                    key={m.src}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{ duration: 0.55, delay: i * 0.06 }}
                  >
                    <VideoFrame src={m.src} poster={m.poster} aspect={m.aspect} alt={`${m.name} — ${t.type}`} onOpen={() => open(m)} />
                    <figcaption className="mt-4 px-1">
                      <span className="block text-sm font-semibold">{m.name}</span>
                      <span className="block text-xs mt-0.5" style={{ color: THEME.muted }}>{t.type}</span>
                    </figcaption>
                  </motion.figure>
                )
              })}
            </div>
          </div>
        </section>

        {/* ---------- LOGOS ---------- */}
        <section className="px-6 md:px-10 py-16 md:py-24" style={{ borderTop: `1px solid ${THEME.hair}` }}>
          <div className="mx-auto" style={{ maxWidth: '1080px' }}>
            <SectionTitle index="02">{s.logosTitle}</SectionTitle>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {LOGOS.map((l, i) => {
                const t = l[lang] || l.fr
                return (
                  <motion.figure
                    key={l.src}
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{ duration: 0.5, delay: i * 0.06 }}
                  >
                    <LogoTile src={l.src} alt={`Logo ${l.name}`} />
                    <figcaption className="mt-3.5 px-1">
                      <span className="block text-sm font-semibold">{l.name}</span>
                      <span className="block text-xs mt-0.5" style={{ color: THEME.muted }}>{t.type}</span>
                    </figcaption>
                  </motion.figure>
                )
              })}
            </div>
          </div>
        </section>

        {/* ---------- AFFICHES ---------- */}
        <section className="px-6 md:px-10 py-16 md:py-24" style={{ borderTop: `1px solid ${THEME.hair}` }}>
          <div className="mx-auto" style={{ maxWidth: '1080px' }}>
            <SectionTitle index="03">{s.affichesTitle}</SectionTitle>
            <div className="grid gap-10 sm:gap-8 sm:grid-cols-2 lg:grid-cols-3 items-start">
              {AFFICHES.map((a, i) => {
                const t = a[lang] || a.fr
                return (
                  <motion.figure
                    key={a.src}
                    className="cursor-pointer"
                    onClick={() => open(a)}
                    initial={{ opacity: 0, y: 26 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{ duration: 0.55, delay: i * 0.07 }}
                  >
                    <PosterMockup src={a.src} alt={`Affiche ${a.name} — ${t.type}`} />
                    <figcaption className="mt-4 px-1">
                      <span className="block text-sm font-semibold">
                        {a.name}
                        {a.slides && <span style={{ color: THEME.muted }}> · {a.slides.length} slides</span>}
                      </span>
                      <span className="block text-xs mt-0.5" style={{ color: THEME.muted }}>{t.type}</span>
                    </figcaption>
                  </motion.figure>
                )
              })}
            </div>
          </div>
        </section>

        {/* ---------- PROJETS WEB & APPS ---------- */}
        <section id="projets" className="px-6 md:px-10 py-16 md:py-24" style={{ borderTop: `1px solid ${THEME.hair}` }}>
          <div className="mx-auto" style={{ maxWidth: '1080px' }}>
            <SectionTitle index="04">{s.sitesTitle}</SectionTitle>
            <div className="grid gap-7 sm:gap-8 sm:grid-cols-2">
              {SITES.map((p, i) => {
                const t = p[lang] || p.fr
                return (
                  <motion.article
                    key={p.url}
                    className="group"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-60px' }}
                    transition={{ duration: 0.55, delay: i * 0.07 }}
                  >
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block relative overflow-hidden rounded-xl"
                      style={{ border: `1px solid ${THEME.hair}`, aspectRatio: '16 / 10', background: '#111' }}
                    >
                      <img
                        src={p.img}
                        alt={`Aperçu de ${p.name}`}
                        loading="lazy"
                        className="w-full h-full transition-transform duration-500 group-hover:scale-[1.04]"
                        style={{ objectFit: 'cover', objectPosition: 'top' }}
                      />
                    </a>
                    <div className="mt-4">
                      <h3 className="text-base font-semibold">{p.name}</h3>
                      <span className="block text-xs mt-0.5" style={{ color: THEME.muted }}>{t.type}</span>
                      <p className="mt-2 text-sm leading-relaxed" style={{ color: THEME.muted }}>{t.desc}</p>
                      <div className="mt-3 flex gap-5 text-sm">
                        <a href={p.url} target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-4" style={{ color: THEME.fg }}>
                          Voir le site ↗
                        </a>
                        {p.repo && (
                          <a href={p.repo} target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-4" style={{ color: THEME.muted }}>
                            Code ↗
                          </a>
                        )}
                      </div>
                    </div>
                  </motion.article>
                )
              })}
            </div>
          </div>
        </section>

        {/* ---------- CTA ---------- */}
        <section id="contact" className="px-6 md:px-10 py-24 md:py-32" style={{ borderTop: `1px solid ${THEME.hair}` }}>
          <div className="mx-auto" style={{ maxWidth: '1080px' }}>
            <h2 className="tracking-tight" style={{ fontFamily: 'var(--font-cool)', fontSize: 'clamp(1.9rem, 4.4vw, 3rem)', fontWeight: 800, letterSpacing: '-0.02em' }}>
              {s.ctaTitle}
            </h2>
            <p className="mt-5 text-base md:text-lg leading-relaxed" style={{ color: THEME.muted, maxWidth: '48ch' }}>
              {s.ctaSub}
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href={`mailto:${EMAIL}`} className="inline-flex items-center gap-2 rounded-full px-7 py-4 text-sm font-bold transition-opacity hover:opacity-85" style={{ background: THEME.fg, color: THEME.bg }}>
                {EMAIL}
              </a>
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full px-7 py-4 text-sm font-medium transition-opacity hover:opacity-70" style={{ border: `1px solid ${THEME.hair}` }}>
                WhatsApp
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* ---------- LECTEUR VIDÉO (lightbox) ---------- */}
      <AnimatePresence>
        {active && (
          <motion.div
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 md:p-8"
            style={{ background: 'rgba(6,6,6,0.92)', backdropFilter: 'blur(8px)' }}
            onClick={() => setActive(null)}
            role="dialog"
            aria-modal="true"
            aria-label={active.name}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <button
              onClick={() => setActive(null)}
              aria-label="Fermer"
              className="absolute top-5 right-5 flex items-center justify-center rounded-full transition-opacity hover:opacity-70"
              style={{ width: '2.75rem', height: '2.75rem', border: `1px solid ${THEME.hair}`, color: THEME.fg, fontSize: '1.1rem' }}
            >
              ✕
            </button>
            <motion.figure
              onClick={(e) => e.stopPropagation()}
              className="flex flex-col items-center"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              {active.slides ? (
                /* Carrousel d'images défilable */
                <div className="flex items-center gap-3 md:gap-5">
                  <button
                    onClick={() => setGi((g) => (g - 1 + active.slides.length) % active.slides.length)}
                    aria-label="Slide précédente"
                    className="flex-shrink-0 flex items-center justify-center rounded-full transition-opacity hover:opacity-70"
                    style={{ width: '2.75rem', height: '2.75rem', border: `1px solid ${THEME.hair}`, color: THEME.fg }}
                  >
                    ‹
                  </button>
                  <img
                    src={active.slides[gi]}
                    alt={`${active.name} — slide ${gi + 1}`}
                    className="rounded-xl block"
                    style={{ maxHeight: '78vh', maxWidth: 'min(80vw, 520px)' }}
                  />
                  <button
                    onClick={() => setGi((g) => (g + 1) % active.slides.length)}
                    aria-label="Slide suivante"
                    className="flex-shrink-0 flex items-center justify-center rounded-full transition-opacity hover:opacity-70"
                    style={{ width: '2.75rem', height: '2.75rem', border: `1px solid ${THEME.hair}`, color: THEME.fg }}
                  >
                    ›
                  </button>
                </div>
              ) : active.src && active.src.endsWith('.mp4') ? (
                <video
                  src={active.src}
                  poster={active.poster}
                  controls
                  autoPlay
                  loop
                  playsInline
                  className="rounded-xl"
                  style={{ maxHeight: '82vh', maxWidth: '92vw', aspectRatio: active.aspect, background: '#000' }}
                />
              ) : (
                <img
                  src={active.src}
                  alt={active.name}
                  className="rounded-xl block"
                  style={{ maxHeight: '82vh', maxWidth: '92vw' }}
                />
              )}
              <figcaption className="mt-4 text-sm" style={{ color: THEME.muted }}>
                <span style={{ color: THEME.fg, fontWeight: 600 }}>{active.name}</span>
                {' — '}
                {(active[lang] || active.fr).type}
                {active.slides && ` · ${gi + 1}/${active.slides.length}`}
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>

      <StudioFooter offer={THEME} />
    </div>
  )
}
