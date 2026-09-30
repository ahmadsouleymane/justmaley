// Réalisations — les vrais travaux graphiques, posés sur des mockups.
//
// Deux familles, qui correspondent aux deux livrables d'une identité :
//   LOGOS     → l'identité (symboles, lockups)
//   AFFICHES  → le print (événements, communication)
//
// `src` pointe vers un asset réel (découpé depuis les planches du studio),
// jamais un contenu recomposé. Les libellés restent courts et factuels.
//
// Les textes sont localisés FR/EN comme le reste du site (voir i18n.jsx).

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
