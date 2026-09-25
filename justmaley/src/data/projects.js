// Preuves — une sélection de projets réels, rangés par pilier.
//
// Chaque projet est une carte affichée sur sa page d'offre (Offer.jsx) sous le
// titre « Preuves ». La structure est la même que src/data/offers.js : `fr` et
// `en` pour le contenu localisé, `name` et `url` communs aux deux langues.
//
// `image` est le chemin d'un visuel (logo, capture) placé dans /public, par
// exemple '/projects/iapronofoot.png'. Tant qu'il est vide (''), la carte
// affiche un titre à la place — il suffit de poser le fichier dans
// /public/projects/ et de renseigner le chemin pour que l'image apparaisse.
//
// Le pilier BUILD reprend les dépôts GitHub publics du studio. BRAND et GROW
// sont vides pour l'instant : le travail d'identité et de contenu n'est pas
// versionné sur GitHub. On ajoute ici les noms au fur et à mesure.

export const PROJECTS = {
  brand: [],
  grow: [],
  build: [
    {
      name: 'IA ProNoFoot',
      url: 'https://github.com/ahmadsouleymane/iapronofoot',
      image: '',
      fr: {
        tag: 'Application · IA · Paiement mobile',
        desc: 'SaaS de pronostics sportifs boosté à l’IA (XGBoost + LSTM + LLM), pensé pour les parieurs d’Afrique de l’Ouest. Paiement à l’usage par Mobile Money, interface francophone.',
      },
      en: {
        tag: 'App · AI · Mobile money',
        desc: 'AI-powered sports-betting SaaS (XGBoost + LSTM + LLM) built for West African bettors. Usage-based Mobile Money billing, French-first interface.',
      },
    },
    {
      name: 'Mister All',
      url: 'https://frontend-iota-rose-97.vercel.app',
      image: '',
      fr: {
        tag: 'Application web · Full-stack',
        desc: 'Plateforme de cours en ligne : comptes, onboarding, profils, notifications. Front React + back Node.js, en production.',
      },
      en: {
        tag: 'Web app · Full-stack',
        desc: 'Online course platform: accounts, onboarding, profiles, notifications. React front-end + Node.js back-end, live in production.',
      },
    },
    {
      name: 'JustMaley',
      url: 'https://justmaley.vercel.app',
      image: '',
      fr: {
        tag: 'Site vitrine · React',
        desc: 'Le studio que tu regardes en ce moment : portail animé, pages de vente bilingues FR/EN, déployé sur Vercel.',
      },
      en: {
        tag: 'Website · React',
        desc: 'The studio you’re looking at right now: animated portal, bilingual FR/EN sales pages, deployed on Vercel.',
      },
    },
  ],
}
