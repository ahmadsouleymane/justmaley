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
    name: 'Reel motion & 3D',
    src: '/projects/videos/motion-3d.mp4',
    poster: '/projects/videos/motion-3d.jpg',
    aspect: '9 / 16',
    fr: { type: 'Motion · 3D · facecam' },
    en: { type: 'Motion · 3D · facecam' },
  },
  {
    name: 'Tu peux monter ma vidéo ?',
    src: '/projects/videos/monter-video.mp4',
    poster: '/projects/videos/monter-video.jpg',
    aspect: '9 / 16',
    fr: { type: 'Motion · chat reveal' },
    en: { type: 'Motion · chat reveal' },
  },
  {
    name: 'Personal branding',
    src: '/projects/videos/personal-branding.mp4',
    poster: '/projects/videos/personal-branding.jpg',
    aspect: '9 / 16',
    fr: { type: 'Montage cinématique' },
    en: { type: 'Cinematic edit' },
  },
  {
    name: 'Pourquoi 15 vues ?',
    src: '/projects/videos/majid.mp4',
    poster: '/projects/videos/majid.jpg',
    aspect: '9 / 16',
    fr: { type: 'Hook · contenu réseaux' },
    en: { type: 'Hook · social content' },
  },
  {
    name: 'Interview formateur',
    src: '/projects/videos/drone.mp4',
    poster: '/projects/videos/drone.jpg',
    aspect: '9 / 16',
    fr: { type: 'Interview captionnée' },
    en: { type: 'Captioned interview' },
  },
  {
    name: 'Coulisses',
    src: '/projects/videos/coulisses.mp4',
    poster: '/projects/videos/coulisses.jpg',
    aspect: '9 / 16',
    fr: { type: 'Making-of & interview' },
    en: { type: 'Behind the scenes' },
  },
  {
    name: 'Facecam',
    src: '/projects/videos/me.mp4',
    poster: '/projects/videos/me.jpg',
    aspect: '9 / 16',
    fr: { type: 'Présentation caméra' },
    en: { type: 'On-camera presentation' },
  },
  {
    name: 'Teaser Masterclass IA',
    src: '/projects/videos/masterclass-ia.mp4',
    poster: '/projects/videos/masterclass-ia.jpg',
    aspect: '9 / 16',
    fr: { type: 'Motion design' },
    en: { type: 'Motion design' },
  },
  {
    name: 'Pas de diplôme',
    src: '/projects/videos/baba.mp4',
    poster: '/projects/videos/baba.jpg',
    aspect: '9 / 16',
    fr: { type: 'Motion storytelling' },
    en: { type: 'Motion storytelling' },
  },
  {
    name: 'Les chiffres',
    src: '/projects/videos/anniversaire.mp4',
    poster: '/projects/videos/anniversaire.jpg',
    aspect: '9 / 16',
    fr: { type: 'Motion design' },
    en: { type: 'Motion design' },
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
    name: 'Création vidéo avec l’IA',
    src: '/projects/affiches/formation-ia.png',
    fr: { type: 'Affiche formation' },
    en: { type: 'Training poster' },
  },
  {
    name: 'Formation IA privée',
    src: '/projects/affiches/formation-ia-privee.png',
    fr: { type: 'Affiche formation' },
    en: { type: 'Training poster' },
  },
  {
    name: 'Équipe Digitalmac',
    src: '/projects/affiches/equipe.png',
    fr: { type: 'Visuel d’équipe' },
    en: { type: 'Team visual' },
  },
  {
    name: '5 métiers du digital',
    src: '/projects/affiches/post-oct.png',
    fr: { type: 'Post réseaux' },
    en: { type: 'Social media post' },
  },
  {
    name: '3 réglages pour attirer des clients',
    src: '/projects/affiches/carrousel-01.png',
    slides: [
      '/projects/affiches/carrousel-01.png',
      '/projects/affiches/carrousel-02.png',
      '/projects/affiches/carrousel-03.png',
      '/projects/affiches/carrousel-04.png',
      '/projects/affiches/carrousel-05.png',
    ],
    fr: { type: 'Carrousel · 5 slides' },
    en: { type: 'Carousel · 5 slides' },
  },
]

// Projets web & apps — de vrais produits en ligne, référencés depuis le GitHub
// d'Ahmad. `img` est une capture du site (dans /public/projects/web), `url` le
// site live, `repo` le dépôt public.
export const SITES = [
  {
    name: 'La Main Sûre',
    img: '/projects/web/lamainsure.jpg',
    url: 'https://la-main-sure.vercel.app',
    repo: 'https://github.com/ahmadsouleymane/LaMainSure',
    fr: { type: 'Marketplace · Next.js', desc: 'Marketplace d’artisans et pros vérifiés, près de chez soi, en Côte d’Ivoire.' },
    en: { type: 'Marketplace · Next.js', desc: 'Marketplace of verified local pros and artisans in Côte d’Ivoire.' },
  },
  {
    name: 'Uiya Biblio',
    img: '/projects/web/uiya-biblio.jpg',
    url: 'https://uiya-biblio.vercel.app',
    repo: 'https://github.com/ahmadsouleymane/uiya-biblio',
    fr: { type: 'Web app · Bibliothèque', desc: 'Gestion de bibliothèque : catalogue, emprunts et présences par QR code.' },
    en: { type: 'Web app · Library', desc: 'Library management: catalog, loans and QR-code attendance.' },
  },
  {
    name: 'Lissafi',
    img: '/projects/web/lissafi.jpg',
    url: 'https://lissafi-one.vercel.app',
    repo: 'https://github.com/ahmadsouleymane/Lissafi',
    fr: { type: 'App Android · POS', desc: 'Caisse enregistreuse pour petits commerces : ventes, crédits, stock, hors-ligne.' },
    en: { type: 'Android app · POS', desc: 'Point-of-sale for small shops: sales, credit, stock, offline-first.' },
  },
  {
    name: 'Djassa',
    img: '/projects/web/djassa.jpg',
    url: 'https://djassa.shop',
    repo: 'https://github.com/ahmadsouleymane/Djassa',
    fr: { type: 'Marketplace · Paiement', desc: 'Marketplace à séquestre : paiement mobile sécurisé (Wave, Orange Money, MTN).' },
    en: { type: 'Marketplace · Payments', desc: 'Escrow marketplace with secure mobile payments (Wave, Orange Money, MTN).' },
  },
]
