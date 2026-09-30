// Cadres de mockup — affiche encadrée et tuile logo.
//
// Des cadres en pur CSS (pas d'image générée) : net à toutes les tailles.
// L'important ici est la crédibilité matérielle — un vrai passe-partout, une
// ombre portée à deux niveaux (contact + diffuse), un reflet de verre discret.
// Le visuel placé dedans est TOUJOURS un vrai asset (affiche ou logo réel),
// jamais un contenu recomposé.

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
