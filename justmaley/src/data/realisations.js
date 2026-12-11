// Réalisations — les vrais travaux, posés sur des mockups.
//
// Trois familles :
//   MONTAGES  → la vidéo (montage, motion, 3D) — des .mp4 dans /public/projects/videos
//   LOGOS     → l'identité (symboles, lockups)
//   AFFICHES  → le print (événements, communication)
//
// `src` pointe vers un asset réel (vidéo ou visuel découpé depuis les planches
// du studio), jamais un contenu recomposé. Les libellés restent courts et factuels.
//
// Les textes sont localisés FR/EN comme le reste du site (voir i18n.jsx).

// Vidéos — montage & motion. Chaque fichier .mp4 vit dans
// /public/projects/videos/ (dépose-le avec le même nom que dans `src`).
// `poster` est une image facultative (.jpg) affichée avant lecture ; la vidéo
// se joue au survol. `aspect` gère l'horizontal (16 / 9) et le vertical
// TikTok/Reels (9 / 16).
export const MONTAGES = [
  {
    name: 'Showreel',
    src: '/projects/videos/showreel.mp4',
    poster: '/projects/videos/showreel.jpg',
    aspect: '16 / 9',
    fr: { type: 'Montage · Motion · 3D' },
    en: { type: 'Editing · Motion · 3D' },
  },
  {
    name: 'Spot promo',
    src: '/projects/videos/montage-1.mp4',
    poster: '/projects/videos/montage-1.jpg',
    aspect: '16 / 9',
    fr: { type: 'Montage dynamique' },
    en: { type: 'Dynamic editing' },
  },
  {
    name: 'Motion + 3D',
    src: '/projects/videos/montage-2.mp4',
    poster: '/projects/videos/montage-2.jpg',
    aspect: '16 / 9',
    fr: { type: 'Motion design' },
    en: { type: 'Motion design' },
  },
  {
    name: 'Short vertical',
    src: '/projects/videos/short-1.mp4',
    poster: '/projects/videos/short-1.jpg',
    aspect: '9 / 16',
    fr: { type: 'TikTok · Reels' },
    en: { type: 'TikTok · Reels' },
  },
  {
    name: 'Short vertical',
    src: '/projects/videos/short-2.mp4',
    poster: '/projects/videos/short-2.jpg',
    aspect: '9 / 16',
    fr: { type: 'TikTok · Reels' },
    en: { type: 'TikTok · Reels' },
  },
  {
    name: 'Habillage animé',
    src: '/projects/videos/montage-3.mp4',
    poster: '/projects/videos/montage-3.jpg',
    aspect: '16 / 9',
    fr: { type: 'Titres & habillage' },
    en: { type: 'Titles & branding' },
  },
]

export const LOGOS = [
  {
    name: 'Djassa',
    src: '/projects/logos/djassa.png',
    fr: { type: 'Marketplace à séquestre' },
    en: { type: 'Escrow marketplace' },
  },
  {
    name: 'Lissafi',
    src: '/projects/logos/lissafi.png',
    fr: { type: 'Caisse enregistreuse Android' },
    en: { type: 'Android point-of-sale' },
  },
  {
    name: 'Le Bon Spot',
    src: '/projects/logos/lebonspot.png',
    fr: { type: 'Identité visuelle' },
    en: { type: 'Visual identity' },
  },
  {
    name: 'Cursus',
    src: '/projects/logos/cursus.png',
    fr: { type: 'Plateforme de cours' },
    en: { type: 'Course platform' },
  },
]

export const AFFICHES = [
  {
    name: 'Biblio Uiya',
    src: '/projects/affiches/biblio-academie.png',
    fr: { type: 'Affiche — Académie' },
    en: { type: 'Poster — Académie' },
  },
  {
    name: 'Biblio Uiya',
    src: '/projects/affiches/biblio-activites.png',
    fr: { type: 'Affiche — Activités' },
    en: { type: 'Poster — Activités' },
  },
  {
    name: 'Bal de promo',
    src: '/projects/affiches/bal-promo.png',
    fr: { type: 'Affiche événement' },
    en: { type: 'Event poster' },
  },
]
