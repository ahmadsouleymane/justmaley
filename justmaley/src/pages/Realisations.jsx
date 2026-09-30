import { motion } from 'framer-motion'
import { useLocale } from '../i18n.jsx'
import { SEO_PAGES } from '../data/seo.js'
import { EMAIL, WHATSAPP_URL } from '../data/contact.js'
import { REALISATIONS } from '../data/realisations.js'
import StudioNav from '../components/StudioNav.jsx'
import StudioFooter from '../components/StudioFooter.jsx'
import Seo from '../components/Seo.jsx'
import { PhoneFrame, BrowserFrame, PosterMockup } from '../components/realisations/frames.jsx'
import { BiblioHome, BiblioQr, MisterallLanding, MisterallCourse } from '../components/realisations/screens.jsx'

// Réalisations — trois projets menés de A à Z, racontés en trois temps
// (contexte, étude, apport). Le studio vend BRAND / GROW / BUILD ; cette page
// est la preuve concrète derrière le pilier BUILD : de vrais systèmes livrés.
//
// Même thème sombre que le reste du studio, même nav/footer thémés.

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
    h1a: 'Trois projets,',
    h1b: 'de A à Z.',
    sub: "Du logo à la mise en production. Chaque réalisation est racontée en trois temps : le contexte, l'étude, et ce que j'y ai concrètement apporté.",
    contexte: 'Contexte',
    etude: 'Étude',
    apport: 'Apport concret',
    stack: 'Stack',
    viewCode: 'Voir le code',
    ctaTitle: 'Tu veux le même genre de travail ?',
    ctaSub: "Un système pensé pour ton activité, livré clé en main. Dis-moi ce qu'il te faut, je te réponds sous 24h.",
  },
  en: {
    eyebrow: 'selected work',
    h1a: 'Three projects,',
    h1b: 'end to end.',
    sub: "From logo to production. Each project is told in three parts: the context, the study, and what I concretely brought to it.",
    contexte: 'Context',
    etude: 'Study',
    apport: 'Concrete contribution',
    stack: 'Stack',
    viewCode: 'View the code',
    ctaTitle: 'Want the same kind of work?',
    ctaSub: "A system built for your business, delivered turnkey. Tell me what you need, I'll reply within 24h.",
  },
}

// Couleurs d'affiche par projet (différentes des couleurs d'app : l'affiche
// pose la marque sur un fond plein, avec le logo blanc).
const POSTER = {
  'biblio-uyia': { bg: '#040848', fg: '#ffffff', accent: '#A71E3C', logo: '/projects/biblio/logo.svg', wordmark: 'Gestion de bibliothèque' },
  lissafi: { bg: '#0f6e46', fg: '#f6faf8', accent: '#7ed6a8', logo: '/projects/lissafi/logo-icon.svg', wordmark: 'Caisse enregistreuse' },
  misterall: { bg: '#0A0A0A', fg: '#ffffff', accent: '#FFFF5C', logo: '/projects/misterall/logo.svg', wordmark: 'Plateforme de cours' },
}

// L'ensemble visuel d'un projet : deux écrans + l'affiche. Lissafi utilise ses
// vraies captures Android (dans des cadres téléphone), Biblio et MisterAll des
// écrans web reconstruits (dans des cadres navigateur). `tagline` est le texte
// localisé, déjà résolu par le parent (pas de hook ici, pour éviter un appel
// conditionnel).
function Visual({ p, tagline }) {
  if (p.slug === 'lissafi') {
    return (
      <div className="grid grid-cols-3 gap-3 sm:gap-4 items-start">
        <PosterMockup {...POSTER.lissafi} name={p.name} tagline={tagline} className="col-span-1" />
        <PhoneFrame className="col-span-1">
          <img src="/projects/lissafi/screens/caisse.png" alt="Écran caisse Lissafi" className="w-full h-full object-cover object-top" loading="lazy" />
        </PhoneFrame>
        <PhoneFrame className="col-span-1">
          <img src="/projects/lissafi/screens/rapports.png" alt="Écran rapports Lissafi" className="w-full h-full object-cover object-top" loading="lazy" />
        </PhoneFrame>
      </div>
    )
  }

  const screens = p.slug === 'misterall'
    ? [<MisterallLanding key="landing" />, <MisterallCourse key="course" />]
    : [<BiblioHome key="home" />, <BiblioQr key="qr" />]

  const poster = POSTER[p.slug]

  return (
    <div className="grid gap-4 sm:gap-5">
      <div className="grid grid-cols-[0.9fr_1.1fr] gap-4 sm:gap-5 items-stretch">
        <BrowserFrame url={p.slug === 'misterall' ? 'misterall.app' : 'biblio.uiya'} className="min-w-0">
          {screens[0]}
        </BrowserFrame>
        <BrowserFrame url={p.slug === 'misterall' ? 'mes-cours' : 'badge-presence'} className="min-w-0">
          {screens[1]}
        </BrowserFrame>
      </div>
      <div className="flex justify-start">
        <PosterMockup {...poster} name={p.name} tagline={tagline} className="w-56 sm:w-64" />
      </div>
    </div>
  )
}

export default function Realisations() {
  const { lang } = useLocale()
  const s = STR[lang] || STR.fr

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

        {/* ---------- PROJETS ---------- */}
        {REALISATIONS.map((p, i) => {
          const t = p[lang] || p.fr
          const role = p.role[lang] || p.role.fr
          return (
            <section key={p.slug} className="px-6 md:px-10 py-16 md:py-24" style={{ borderTop: `1px solid ${THEME.hair}` }}>
              <div className="mx-auto" style={{ maxWidth: '1080px' }}>
                {/* En-tête projet */}
                <motion.header
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ duration: 0.5 }}
                  className="mb-10 md:mb-14"
                >
                  <div className="flex items-baseline gap-4 mb-4">
                    <span className="font-black tracking-tight" style={{ fontFamily: 'var(--font-cool)', fontSize: 'clamp(2rem, 4vw, 3rem)', color: p.palette.accent }}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div>
                      <h2 className="tracking-tight" style={{ fontFamily: 'var(--font-cool)', fontSize: 'clamp(1.6rem, 3.6vw, 2.6rem)', fontWeight: 800, letterSpacing: '-0.02em' }}>
                        {p.name}
                      </h2>
                      <p className="text-sm mt-1" style={{ color: THEME.muted }}>{role} · {p.year}</p>
                    </div>
                  </div>

                  <p className="text-lg md:text-xl leading-snug" style={{ maxWidth: '48ch', fontWeight: 500 }}>
                    {t.tag}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {p.stack.map((tech) => (
                      <span key={tech} className="text-[11px] font-semibold px-3 py-1.5 rounded-full" style={{ border: `1px solid ${THEME.hair}`, color: THEME.muted }}>
                        {tech}
                      </span>
                    ))}
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-bold px-3 py-1.5 rounded-full transition-opacity hover:opacity-70"
                      style={{ background: p.palette.accent, color: '#0A0A0A' }}
                    >
                      {s.viewCode} ↗
                    </a>
                  </div>
                </motion.header>

                {/* Storytelling + visuels */}
                <div className="grid gap-10 lg:gap-14 lg:grid-cols-[1.05fr_1fr] items-start">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.55 }}
                    className="space-y-9"
                  >
                    <StoryBlock label={s.contexte} accent={p.palette.accent} body={t.contexte} />
                    <StoryBlock label={s.etude} accent={p.palette.accent} body={t.etude} />

                    <div>
                      <h3 className="flex items-center gap-2.5 mb-5 text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: THEME.muted }}>
                        <span className="w-2 h-2 rounded-full" style={{ background: p.palette.accent }} />
                        {s.apport}
                      </h3>
                      <ul className="space-y-4">
                        {t.apports.map(([label, desc]) => (
                          <li key={label} className="grid gap-1" style={{ gridTemplateColumns: 'minmax(0, 130px) 1fr' }}>
                            <span className="text-sm font-semibold" style={{ color: THEME.fg }}>{label}</span>
                            <span className="text-sm leading-relaxed" style={{ color: THEME.muted }}>{desc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: 24 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                  >
                    <Visual p={p} tagline={t.tag} />
                  </motion.div>
                </div>
              </div>
            </section>
          )
        })}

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

      <StudioFooter offer={THEME} />
    </div>
  )
}

// Un bloc de storytelling (Contexte / Étude) : un libellé surligné + le texte.
function StoryBlock({ label, accent, body }) {
  return (
    <div>
      <h3 className="flex items-center gap-2.5 mb-3 text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: 'rgba(227,231,211,0.62)' }}>
        <span className="w-2 h-2 rounded-full" style={{ background: accent }} />
        {label}
      </h3>
      <p className="text-[15px] leading-relaxed" style={{ color: 'rgba(227,231,211,0.78)', maxWidth: '56ch' }}>
        {body}
      </p>
    </div>
  )
}
