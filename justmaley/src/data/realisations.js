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
    name: 'Masterclass IA',
    src: '/projects/videos/masterclass-ia.mp4',
    poster: '/projects/videos/masterclass-ia.jpg',
    aspect: '9 / 16',
    fr: { type: 'Spot événement' },
    en: { type: 'Event promo' },
  },
  {
    name: 'Majid',
    src: '/projects/videos/majid.mp4',
    poster: '/projects/videos/majid.jpg',
    aspect: '9 / 16',
    fr: { type: 'Montage client' },
    en: { type: 'Client edit' },
  },
  {
    name: 'Souleymane Edits',
    src: '/projects/videos/me.mp4',
    poster: '/projects/videos/me.jpg',
    aspect: '9 / 16',
    fr: { type: 'Montage perso · Motion' },
    en: { type: 'Personal edit · Motion' },
  },
  {
    name: 'Coulisses',
    src: '/projects/videos/coulisses.mp4',
    poster: '/projects/videos/coulisses.jpg',
    aspect: '9 / 16',
    fr: { type: 'Making-of' },
    en: { type: 'Behind the scenes' },
  },
  {
    name: 'Aftermovie',
    src: '/projects/videos/anniversaire.mp4',
    poster: '/projects/videos/anniversaire.jpg',
    aspect: '9 / 16',
    fr: { type: 'Aftermovie événement' },
    en: { type: 'Event aftermovie' },
  },
  {
    name: 'Prise de vue drone',
    src: '/projects/videos/drone.mp4',
    poster: '/projects/videos/drone.jpg',
    aspect: '9 / 16',
    fr: { type: 'Captation aérienne' },
    en: { type: 'Aerial footage' },
  },
  {
    name: 'Baba',
    src: '/projects/videos/baba.mp4',
    poster: '/projects/videos/baba.jpg',
    aspect: '9 / 16',
    fr: { type: 'Montage court' },
    en: { type: 'Short edit' },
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
  {
    name: 'Masterclass IA',
    src: '/projects/affiches/formation-ia.png',
    fr: { type: 'Affiche formation' },
    en: { type: 'Training poster' },
  },
  {
    name: 'Digitalmac',
    src: '/projects/affiches/equipe.png',
    fr: { type: 'Visuel équipe' },
    en: { type: 'Team visual' },
  },
  {
    name: 'Post réseaux',
    src: '/projects/affiches/post-oct.png',
    fr: { type: 'Publication social media' },
    en: { type: 'Social media post' },
  },
  {
    name: 'Carrousel réseaux',
    src: '/projects/affiches/carrousel-oct.png',
    fr: { type: 'Carrousel — 5 slides' },
    en: { type: 'Carousel — 5 slides' },
  },
]
