import { useRef, useState, useEffect } from 'react'

// Cadres de mockup — affiche encadrée, tuile logo et écran vidéo.
//
// Des cadres en pur CSS (pas d'image générée) : net à toutes les tailles.
// L'important ici est la crédibilité matérielle — un vrai passe-partout, une
// ombre portée à deux niveaux (contact + diffuse), un reflet de verre discret.
// Le visuel placé dedans est TOUJOURS un vrai asset (vidéo, affiche ou logo
// réel), jamais un contenu recomposé.

/**
 * Affiche encadrée — l'affiche réelle dans un cadre fin + passe-partout clair,
 * posée sur un mur sombre avec un léger relief et un reflet de verre.
 */
export function PosterMockup({ src, alt, className = '' }) {
  return (
    <div className={`relative ${className}`} style={{ perspective: '1600px' }}>
      {/* Lumière au mur derrière l'affiche */}
      <div
        aria-hidden="true"
        className="absolute -inset-8 rounded-full"
        style={{ background: 'radial-gradient(ellipse 60% 55% at 50% 42%, rgba(227,231,211,0.09) 0%, transparent 70%)' }}
      />
      <div
        className="relative"
        style={{
          transform: 'rotateX(1.2deg) rotateY(-2.5deg)',
          transformStyle: 'preserve-3d',
          boxShadow:
            '0 1px 2px rgba(0,0,0,0.55), 0 14px 30px -12px rgba(0,0,0,0.65), 0 50px 90px -34px rgba(0,0,0,0.85)',
        }}
      >
        {/* Cadre */}
        <div
          className="rounded-[4px]"
          style={{
            padding: '7px',
            background: 'linear-gradient(165deg, #2c2c2c 0%, #141414 45%, #232323 100%)',
            boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.06)',
          }}
        >
          {/* Passe-partout */}
          <div className="rounded-[2px] relative" style={{ padding: '4.5%', background: '#f4f3ef' }}>
            <div className="relative overflow-hidden">
              <img src={src} alt={alt} loading="lazy" className="block w-full h-auto" />
              {/* Reflet de verre — discret, un liseré spéculaire étroit, pas un voile */}
              <div
                aria-hidden="true"
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'linear-gradient(115deg, transparent 36%, rgba(255,255,255,0.06) 43%, rgba(255,255,255,0.015) 50%, transparent 55%)',
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Écran vidéo — une vidéo réelle dans un châssis sombre type moniteur, avec le
 * même langage matériel que l'affiche (bezel dégradé, double ombre, reflet de
 * verre). La vidéo est muette, bouclée et se lance au survol (desktop) ou au
 * tap (mobile). `aspect` adapte le format : '16 / 9' horizontal, '9 / 16'
 * vertical pour les shorts.
 */
export function VideoFrame({ src, poster, alt, aspect = '16 / 9', className = '', onOpen }) {
  const ref = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [hovered, setHovered] = useState(false)

  const play = () => {
    setHovered(true)
    const v = ref.current
    if (!v) return
    const p = v.play()
    if (p && typeof p.then === 'function') p.then(() => setPlaying(true)).catch(() => {})
  }
  const stop = () => {
    setHovered(false)
    const v = ref.current
    if (!v) return
    v.pause()
    setPlaying(false)
  }
  const toggle = () => (playing ? stop() : play())

  // Sur desktop (survol disponible), la lecture est gérée au survol.
  // Sur mobile/tactile (pas de survol), on lance la vidéo quand la vignette
  // entre dans l'écran et on la met en pause quand elle en sort — sinon les
  // vidéos ne joueraient jamais pour les visiteurs sur téléphone.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    if (window.matchMedia('(hover: hover)').matches) return
    const v = ref.current
    if (!v) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const p = v.play()
          if (p && typeof p.then === 'function') p.then(() => setPlaying(true)).catch(() => {})
        } else {
          v.pause()
          setPlaying(false)
        }
      },
      { threshold: 0.6 },
    )
    obs.observe(v)
    return () => obs.disconnect()
  }, [])

  return (
    <div
      className={`relative ${className}`}
      onMouseEnter={play}
      onMouseLeave={stop}
      onClick={onOpen || toggle}
      style={{ cursor: 'pointer' }}
    >
      {/* Lueur derrière l'écran */}
      <div
        aria-hidden="true"
        className="absolute -inset-6 rounded-full transition-opacity duration-500"
        style={{
          opacity: hovered ? 1 : 0.6,
          background: 'radial-gradient(ellipse 60% 55% at 50% 45%, rgba(227,231,211,0.1) 0%, transparent 70%)',
        }}
      />
      <div
        className="relative rounded-[12px] transition-transform duration-500 ease-out"
        style={{
          padding: '8px',
          transform: hovered ? 'translateY(-6px) scale(1.012)' : 'none',
          background: 'linear-gradient(165deg, #2c2c2c 0%, #141414 45%, #232323 100%)',
          boxShadow: hovered
            ? 'inset 0 0 0 1px rgba(255,255,255,0.08), 0 2px 4px rgba(0,0,0,0.55), 0 26px 50px -16px rgba(0,0,0,0.78), 0 70px 120px -48px rgba(0,0,0,0.9)'
            : 'inset 0 0 0 1px rgba(255,255,255,0.06), 0 1px 2px rgba(0,0,0,0.55), 0 16px 34px -14px rgba(0,0,0,0.7), 0 50px 90px -40px rgba(0,0,0,0.85)',
        }}
      >
        <div
          className="relative overflow-hidden rounded-[6px]"
          style={{ aspectRatio: aspect, background: '#0d0d0d' }}
        >
          <video
            ref={ref}
            src={src}
            poster={poster}
            aria-label={alt}
            muted
            loop
            playsInline
            preload="metadata"
            className="block w-full h-full"
            style={{ objectFit: 'cover' }}
          />
          {/* Reflet de verre */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(115deg, transparent 38%, rgba(255,255,255,0.05) 44%, rgba(255,255,255,0.012) 50%, transparent 56%)',
            }}
          />
          {/* Bouton lecture — disparaît pendant la lecture */}
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center pointer-events-none transition-opacity duration-300"
            style={{ opacity: playing ? 0 : 1 }}
          >
            <span
              className="flex items-center justify-center rounded-full"
              style={{
                width: '3.25rem',
                height: '3.25rem',
                background: 'rgba(10,10,10,0.55)',
                backdropFilter: 'blur(6px)',
                border: '1px solid rgba(227,231,211,0.3)',
                color: '#E3E7D3',
                fontSize: '0.9rem',
                paddingLeft: '0.2rem',
              }}
            >
              ▶
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Tuile logo — un logo réel sur une carte sombre unie, centré, avec une ombre
 * douce. Le fond gris d'origine du logo est recadré au plus serré, puis posé
 * sur cette carte pour un rendu net et volontaire.
 */
export function LogoTile({ src, alt, className = '' }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl flex items-center justify-center ${className}`}
      style={{
        // Le fond épouse exactement le gris des planches de logo (#383838) :
        // le logo découpé se fond dedans sans bordure de capture visible.
        background: '#383838',
        border: '1px solid rgba(255,255,255,0.07)',
        boxShadow: '0 1px 2px rgba(0,0,0,0.5), 0 18px 44px -22px rgba(0,0,0,0.75)',
        padding: '1.75rem',
        minHeight: '10rem',
      }}
    >
      <img src={src} alt={alt} loading="lazy" className="max-w-full w-auto h-auto" style={{ maxHeight: '6.5rem', objectFit: 'contain' }} />
    </div>
  )
}
