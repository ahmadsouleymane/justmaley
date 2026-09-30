// Écrans reconstruits — des mini-interfaces fidèles aux vraies apps.
//
// Biblio Uiya et MisterAll ont besoin d'un backend (MongoDB) pour afficher des
// données, donc on ne peut pas les capturer telles quelles. On reconstruit ici
// les écrans clés avec leurs VRAIES couleurs, typos et hiérarchies, pour que le
// portfolio montre à quoi ressemblent réellement ces apps. Lissafi, lui, a de
// vraies captures (écran Android) — il passe par des images, pas par ces
// composants.

const BIBLIO_COVERS = [
  { src: '/projects/biblio/covers/phi.jpg', cat: 'Philosophie' },
  { src: '/projects/biblio/covers/dr.jpg', cat: 'Droit' },
  { src: '/projects/biblio/covers/liv.jpg', cat: 'Littérature' },
  { src: '/projects/biblio/covers/dp.jpg', cat: 'Développement' },
  { src: '/projects/biblio/covers/seg.jpg', cat: 'Économie' },
  { src: '/projects/biblio/covers/ang.jpg', cat: 'Anglais' },
]

const CATEGORIES = ['Tout', 'Philosophie', 'Droit', 'Littérature', 'Économie', 'Anglais', 'Rédaction', 'Dictionnaires']

// Un faux QR code (décoratif, non scannable) : une grille avec les trois
// repères de coin, pour illustrer le badge de présence de Biblio.
function QrGlyph({ size = 120 }) {
  const n = 21
  const cells = []
  const finder = (x, y) => x < 7 && y < 7 || x >= n - 7 && y < 7 || x < 7 && y >= n - 7
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const inFinder = finder(x, y)
      const ring = inFinder && (x === 0 || x === 6 || y === 0 || y === 6 || x === n - 1 || x === n - 7 || y === n - 1 || y === n - 7)
      const core = inFinder && x >= 2 && x <= 4 && y >= 2 && y <= 4
      const filled = ring || core || (!inFinder && (x * 7 + y * 13 + x * y) % 7 < 3)
      if (filled) cells.push([x, y])
    }
  }
  return (
    <svg width={size} height={size} viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges" aria-hidden="true">
      <rect width={n} height={n} fill="#ffffff" />
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#040848" />
      ))}
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/*  Biblio Uiya                                                        */
/* ------------------------------------------------------------------ */

export function BiblioHome() {
  return (
    <div style={{ background: '#F4F6FF', color: '#040848', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {/* Header */}
      <header style={{ background: 'linear-gradient(135deg, #040848 0%, #0a1260 100%)', color: '#fff', padding: '0.9rem 1.4rem' }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/projects/biblio/logo.svg" alt="Biblio" style={{ height: '1.5rem', width: 'auto' }} />
          </div>
          <nav className="flex items-center gap-5 text-[12px] font-medium" style={{ opacity: 0.85 }}>
            <span>Catalogue</span>
            <span>Emprunts</span>
            <span>Événements</span>
          </nav>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center rounded-full text-[11px] font-bold" style={{ width: '1.9rem', height: '1.9rem', background: '#A71E3C' }}>A</span>
          </div>
        </div>
      </header>

      {/* Hero + recherche */}
      <div style={{ background: 'linear-gradient(135deg, #040848 0%, #0e1a7a 100%)', color: '#fff', padding: '0 1.4rem 1.6rem' }}>
        <p className="text-[11px] uppercase tracking-[0.2em] mb-1" style={{ color: 'rgba(255,255,255,0.55)' }}>Bibliothèque UIYA</p>
        <p className="text-xl font-bold leading-tight mb-4" style={{ maxWidth: '30ch' }}>Trouve ton prochain livre.</p>
        <div className="flex items-center gap-2 rounded-xl px-4 h-11" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2.2"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
          <span className="text-[13px]" style={{ color: 'rgba(255,255,255,0.4)' }}>Titre, auteur, catégorie…</span>
        </div>
      </div>

      {/* Catégories */}
      <div className="flex gap-2 overflow-hidden px-5 py-4">
        {CATEGORIES.slice(0, 6).map((c, i) => (
          <span
            key={c}
            className="shrink-0 px-3.5 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap"
            style={i === 0 ? { background: '#040848', color: '#fff' } : { background: '#fff', color: '#64748b', border: '1px solid rgba(4,8,72,0.1)' }}
          >
            {c}
          </span>
        ))}
      </div>

      {/* Grille de livres (vraies couvertures) */}
      <div className="px-5 pb-6">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[13px] font-bold">Derniers ajouts</span>
          <span className="text-[11px] font-semibold" style={{ color: '#A71E3C' }}>Tout voir →</span>
        </div>
        <div className="grid gap-3" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
          {BIBLIO_COVERS.map((b) => (
            <div key={b.src} className="rounded-lg overflow-hidden" style={{ boxShadow: '0 1px 3px rgba(4,8,72,0.12)' }}>
              <img src={b.src} alt={b.cat} loading="lazy" style={{ aspectRatio: '2/3', width: '100%', objectFit: 'cover', display: 'block' }} />
              <div className="bg-white px-2 py-1.5">
                <span className="block text-[10px] font-semibold truncate">{b.cat}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function BiblioQr() {
  return (
    <div className="flex flex-col items-center text-center" style={{ background: 'linear-gradient(160deg, #040848 0%, #0a1260 100%)', color: '#fff', fontFamily: 'Inter, system-ui, sans-serif', padding: '2rem 1.5rem' }}>
      <img src="/projects/biblio/logo.svg" alt="Biblio" style={{ height: '1.4rem', width: 'auto', opacity: 0.9 }} className="mb-6" />
      <div className="rounded-2xl p-4 mb-5" style={{ background: '#fff', boxShadow: '0 20px 50px -20px rgba(0,0,0,0.6)' }}>
        <QrGlyph size={132} />
      </div>
      <p className="text-lg font-bold">Badge-toi pour entrer</p>
      <p className="text-[12px] mt-1.5" style={{ color: 'rgba(255,255,255,0.6)', maxWidth: '26ch' }}>
        Présente ce code à l'entrée de la bibliothèque.
      </p>
      <div className="mt-5 w-full rounded-xl px-4 py-3 flex items-center justify-between" style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}>
        <span className="text-[12px]" style={{ color: 'rgba(255,255,255,0.7)' }}>Awa · Étudiante</span>
        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full" style={{ background: 'rgba(74,222,128,0.15)', color: '#4ade80' }}>Présent</span>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  MisterAll                                                          */
/* ------------------------------------------------------------------ */

export function MisterallLanding() {
  return (
    <div
      style={{
        background: '#0A0A0A',
        backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.05) 1px, transparent 0)',
        backgroundSize: '32px 32px',
        color: '#fff',
        fontFamily: 'Montserrat, system-ui, sans-serif',
        padding: '1.6rem 1.6rem 2rem',
      }}
    >
      <div className="flex items-center justify-between mb-8">
        <img src="/projects/misterall/logo.svg" alt="MisterAll" style={{ height: '1.5rem', width: 'auto' }} />
        <div className="flex items-center gap-4 text-[12px]" style={{ color: '#A3A3A3' }}>
          <span>Cours</span>
          <span>Fiches</span>
          <span className="px-3 py-1.5 rounded-lg font-semibold text-black" style={{ background: '#FFFF5C' }}>Se connecter</span>
        </div>
      </div>

      <div style={{ maxWidth: '34ch' }}>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold mb-4 px-2.5 py-1 rounded-full" style={{ background: 'rgba(255,255,92,0.12)', color: '#FFFF5C' }}>
          ✦ Plateforme de cours
        </span>
        <p className="leading-[1.05] font-bold" style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)' }}>
          Apprends. <br />Partage. <span style={{ color: '#FFFF5C' }}>Réussis.</span>
        </p>
        <p className="text-[13px] mt-4 leading-relaxed" style={{ color: '#A3A3A3' }}>
          Crée tes cours, tes fiches et tes quiz, et révise partout — même hors ligne.
        </p>
        <div className="flex items-center gap-3 mt-6">
          <span className="px-4 py-2.5 rounded-lg text-[13px] font-bold text-black" style={{ background: '#FFFF5C' }}>Commencer gratuitement</span>
          <span className="px-4 py-2.5 rounded-lg text-[13px] font-semibold" style={{ border: '1px solid rgba(255,255,255,0.14)' }}>Voir les cours</span>
        </div>
      </div>
    </div>
  )
}

const COURSES = [
  { title: 'Algèbre linéaire', cat: 'Mathématiques', pct: 72, accent: '#FFFF5C' },
  { title: 'Philosophie — Terminale', cat: 'Littérature', pct: 40, accent: '#7C9CFF' },
  { title: 'Grammaire anglaise', cat: 'Langues', pct: 88, accent: '#6EE7B7' },
]

export function MisterallCourse() {
  return (
    <div style={{ background: '#0A0A0A', color: '#fff', fontFamily: 'Montserrat, system-ui, sans-serif', padding: '1.4rem 1.4rem 1.8rem' }}>
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-[11px] mb-1" style={{ color: '#737373' }}>Bonjour 👋</p>
          <p className="text-lg font-bold">Mes cours</p>
        </div>
        <img src="/projects/misterall/logo.svg" alt="" style={{ height: '1.2rem', width: 'auto', opacity: 0.9 }} />
      </div>

      <div className="grid gap-3 mb-5" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        {[
          ['12', 'cours suivis'],
          ['4', 'quiz réussis'],
          ['8', 'fiches créées'],
        ].map(([v, l]) => (
          <div key={l} className="rounded-xl p-3" style={{ background: '#121212', border: '1px solid rgba(255,255,255,0.07)' }}>
            <div className="text-xl font-bold" style={{ color: '#FFFF5C' }}>{v}</div>
            <div className="text-[10px] mt-0.5" style={{ color: '#737373' }}>{l}</div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {COURSES.map((c) => (
          <div key={c.title} className="rounded-xl p-3.5 flex items-center gap-3" style={{ background: '#121212', border: '1px solid rgba(255,255,255,0.07)' }}>
            <div className="rounded-lg flex items-center justify-center shrink-0 font-black text-black" style={{ width: '2.5rem', height: '2.5rem', background: c.accent, fontSize: '0.8rem' }}>
              {c.title.slice(0, 1)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[13px] font-semibold truncate">{c.title}</div>
              <div className="text-[10px]" style={{ color: '#737373' }}>{c.cat}</div>
              <div className="mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
                <div style={{ width: `${c.pct}%`, height: '100%', background: c.accent }} />
              </div>
            </div>
            <span className="text-[11px] font-bold shrink-0" style={{ color: c.accent }}>{c.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}
