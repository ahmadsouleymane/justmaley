// Cadres de mockup — téléphone, fenêtre navigateur, affiche encadrée.
//
// Des cadres en pur CSS/SVG (pas d'image générée) : nets à toutes les tailles,
// et cohérents avec la ligne éditoriale du studio. Le contenu vient de
// l'extérieur (captures réelles ou écrans reconstruits), les cadres se
// contentent de le mettre en scène.

/**
 * Téléphone — un cadre sombre à coins très arrondis, une pastille d'écouteur
 * et une encoche caméra, une ombre portée. `children` est l'écran (image ou
 * JSX). Le ratio 9/19.5 correspond aux captures Lissafi (1080×2400).
 */
export function PhoneFrame({ children, className = '' }) {
  return (
    <div className={`relative ${className}`} style={{ aspectRatio: '9 / 19.5', width: '100%' }}>
      {/* Ombre au sol */}
      <div
        aria-hidden="true"
        className="absolute -inset-x-6 -bottom-8 h-16 rounded-full"
        style={{ background: 'radial-gradient(ellipse 50% 60% at 50% 50%, rgba(0,0,0,0.5) 0%, transparent 70%)', filter: 'blur(12px)' }}
      />
      {/* Coque */}
      <div
        className="relative w-full h-full rounded-[42px] p-[10px]"
        style={{ background: 'linear-gradient(160deg, #2a2a2a 0%, #0c0c0c 55%, #1a1a1a 100%)', boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08), 0 24px 60px -18px rgba(0,0,0,0.7)' }}
      >
        {/* Boutons latéraux */}
        <span aria-hidden="true" className="absolute -left-[2px] top-24 h-10 w-[3px] rounded-l" style={{ background: '#2a2a2a' }} />
        <span aria-hidden="true" className="absolute -right-[2px] top-32 h-14 w-[3px] rounded-r" style={{ background: '#2a2a2a' }} />
        {/* Écran */}
        <div className="relative w-full h-full rounded-[32px] overflow-hidden" style={{ background: '#000' }}>
          {children}
          {/* Écouteur + caméra */}
          <span aria-hidden="true" className="absolute top-2 left-1/2 -translate-x-1/2 h-[20px] w-[96px] rounded-full" style={{ background: '#050505', zIndex: 20 }} />
          <span aria-hidden="true" className="absolute top-[9px] right-1/2 translate-x-[70px] h-[10px] w-[10px] rounded-full" style={{ background: 'radial-gradient(circle at 35% 35%, #1a2a33 0%, #05070a 70%)', zIndex: 20 }} />
        </div>
      </div>
    </div>
  )
}

/**
 * Fenêtre navigateur — une barre de titre avec trois pastilles et un champ
 * d'URL, puis l'écran web reconstruit en dessous.
 */
export function BrowserFrame({ children, url = 'app.local', className = '' }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl ${className}`}
      style={{ background: '#0f0f0f', boxShadow: '0 24px 60px -18px rgba(0,0,0,0.7), inset 0 0 0 1px rgba(255,255,255,0.06)' }}
    >
      {/* Barre de titre */}
      <div className="flex items-center gap-2 px-4 h-10" style={{ background: 'rgba(255,255,255,0.04)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-1.5 shrink-0">
          <span className="w-3 h-3 rounded-full" style={{ background: '#ff5f57' }} />
          <span className="w-3 h-3 rounded-full" style={{ background: '#febc2e' }} />
          <span className="w-3 h-3 rounded-full" style={{ background: '#28c840' }} />
        </div>
        <div
          className="flex-1 mx-auto max-w-[220px] h-6 rounded-md flex items-center px-3 text-[11px]"
          style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.4)', fontFamily: 'var(--font-body)' }}
        >
          <span className="truncate">{url}</span>
        </div>
        <div className="w-10 shrink-0" />
      </div>
      {/* Contenu */}
      <div className="relative">{children}</div>
    </div>
  )
}

/**
 * Affiche encadrée — le « poster mockup » demandé : l'affiche composée à
 * partir de la vraie identité du projet (logo + nom + tagline), posée dans un
 * cadre fin avec un léger relief, sur un mur légèrement incliné.
 */
export function PosterMockup({ bg, fg, accent, name, tagline, logo, wordmark, className = '' }) {
  return (
    <div className={`relative ${className}`} style={{ perspective: '1200px' }}>
      {/* Mur */}
      <div
        aria-hidden="true"
        className="absolute -inset-6 rounded-3xl"
        style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 30%, rgba(227,231,211,0.06) 0%, transparent 70%)' }}
      />
      <div
        className="relative"
        style={{ transform: 'rotateX(2deg) rotateY(-4deg)', transformStyle: 'preserve-3d', boxShadow: '0 40px 80px -30px rgba(0,0,0,0.8)' }}
      >
        {/* Cadre */}
        <div className="rounded-lg p-2.5" style={{ background: 'linear-gradient(160deg, #2b2b2b 0%, #111 50%, #262626 100%)' }}>
          {/* Passe-partout */}
          <div className="rounded-sm p-3" style={{ background: '#f4f3ef' }}>
            {/* Affiche */}
            <div
              className="relative overflow-hidden rounded-sm flex flex-col justify-between"
              style={{
                aspectRatio: '3 / 4',
                background: bg,
                color: fg,
                padding: '1.4rem',
              }}
            >
              {/* texture subtile façon affiche imprimée */}
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.05) 1px, transparent 0)',
                  backgroundSize: '18px 18px',
                  opacity: bg === '#0A0A0A' ? 1 : 0.4,
                }}
              />
              <div className="relative flex items-start justify-between">
                <img src={logo} alt="" className="h-10 w-auto" style={{ filter: 'drop-shadow(0 1px 0 rgba(0,0,0,0.2))' }} />
                <span
                  className="inline-block h-2.5 w-2.5 rounded-full"
                  style={{ background: accent, boxShadow: `0 0 0 4px ${accent}22` }}
                />
              </div>
              <div className="relative">
                <div className="h-px w-full mb-4" style={{ background: 'rgba(255,255,255,0.18)' }} />
                <div className="text-[10px] uppercase tracking-[0.28em] mb-1.5" style={{ opacity: 0.55 }}>
                  {wordmark}
                </div>
                <p className="leading-tight" style={{ fontFamily: 'var(--font-cool)', fontWeight: 700, fontSize: 'clamp(1.05rem, 2.4vw, 1.6rem)', letterSpacing: '-0.01em' }}>
                  {name}
                </p>
                <p className="mt-3 text-[11px] leading-snug" style={{ opacity: 0.72, maxWidth: '24ch' }}>
                  {tagline}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
