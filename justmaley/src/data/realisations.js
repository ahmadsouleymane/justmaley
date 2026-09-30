// Réalisations — trois projets menés de A à Z, racontés en trois temps.
//
// Chaque projet suit la même trame de storytelling :
//   contexte  → le problème de départ, avant qu'on intervienne
//   etude     → les choix de conception et techniques, et pourquoi
//   apports   → ce qui a été concrètement livré (du logo à la mise en prod)
//
// `palette` porte les vraies couleurs de marque de chaque projet : elles
// servent aux mockups (affiche, cadres) pour que chaque carte sonne juste.
// `stack` est la liste des technos, affichée en badges sous le titre.
// `url` pointe vers le dépôt GitHub public, preuve à l'appui.
//
// Les textes sont localisés FR/EN comme le reste du site (voir i18n.jsx).

export const REALISATIONS = [
  {
    slug: 'biblio-uyia',
    name: 'Biblio Uiya',
    year: '2026',
    url: 'https://github.com/ahmadsouleymane/uiya-biblio',
    role: { fr: 'Conception & développement', en: 'Design & development' },
    stack: ['React 19', 'Express 5', 'MongoDB', 'Tailwind', 'QR code', 'IA (Groq)'],
    palette: {
      bg: '#F4F6FF', // fond clair de l'app
      surface: '#ffffff',
      primary: '#040848', // navy
      accent: '#A71E3C', // crimson
      fg: '#040848',
      muted: '#64748b',
    },
    fr: {
      tag: "Le catalogue d'une école — du prêt au QR code.",
      contexte:
        "L'UIYA gère sa bibliothèque au papier : fiches d'emprunt manuscrites, présence au compteur, aucun suivi des retards. Des livres disparaissent, et les élèves ne savent pas ce qui est réellement disponible.",
      etude:
        "Une application web full-stack pensée pour un usage quotidien : catalogue et recherche, emprunts et réservations, présence physique par QR code scanné à l'entrée, amendes et relances automatiques par email, et une IA qui rédige les descriptions de livres. Auth par JWT, PDF servis via Cloudinary.",
      apports: [
        ['Identité', 'Logo et identité visuelle de la bibliothèque.'],
        ['Architecture', 'Backend Express complet : modèles Mongoose, routes, contrôleurs, services.'],
        ['Application', 'SPA React : catalogue, recherche, catégories, dark mode.'],
        ['Présence QR', "L'élève se badge avec son QR code, sa présence est enregistrée."],
        ['Administration', 'Tableau de bord : livres, adhérents, prêts, amendes, événements.'],
      ],
    },
    en: {
      tag: "A school's catalogue — from loan to QR code.",
      contexte:
        "UIYA runs its library on paper: handwritten loan slips, presence taken at the desk, no tracking of late returns. Books go missing, and students can't tell what's actually available.",
      etude:
        "A full-stack web app built for daily use: catalogue and search, loans and reservations, physical presence via QR code scanned at the door, fines and automatic email reminders, and an AI that writes book descriptions. JWT auth, PDFs served through Cloudinary.",
      apports: [
        ['Identity', 'Logo and visual identity for the library.'],
        ['Architecture', 'Complete Express backend: Mongoose models, routes, controllers, services.'],
        ['Application', 'React SPA: catalogue, search, categories, dark mode.'],
        ['QR presence', 'Students badge in with their QR code; attendance is recorded.'],
        ['Administration', 'Dashboard: books, members, loans, fines, events.'],
      ],
    },
  },

  {
    slug: 'lissafi',
    name: 'Lissafi',
    year: '2026',
    url: 'https://github.com/ahmadsouleymane/Lissafi',
    role: { fr: 'Produit & développement', en: 'Product & development' },
    stack: ['Kotlin', 'Jetpack Compose', 'SQLite', 'Supabase', 'Next.js', 'Bluetooth ESC/POS'],
    palette: {
      bg: '#0a1a12', // encre verte (fond sombre)
      surface: '#f6faf8',
      primary: '#0f6e46', // émeraude
      accent: '#0f6e46',
      fg: '#f6faf8',
      muted: 'rgba(246,250,248,0.62)',
    },
    fr: {
      tag: 'Une caisse qui marche même sans réseau.',
      contexte:
        "À Niamey, les petits commerces notent leurs ventes sur un cahier : pas d'historique fiable, pas de suivi des dettes. Les caisses existantes supposent une connexion permanente et un abonnement qu'ils ne peuvent pas payer.",
      etude:
        "Une application Android native (Kotlin + Jetpack Compose) en local-first : SQLite est la source de vérité, Supabase synchronise en arrière-plan dès que le réseau revient. APK distribué hors Play Store, tickets imprimés en Bluetooth, recherche code-barres via Open Food Facts, essai gratuit 14 jours puis paywall.",
      apports: [
        ['Identité', 'Logo (6 déclinaisons), app icon, landing page.'],
        ['App Android', 'Caisse, produits, clients, rapports, dettes, scan code-barres.'],
        ['Back-office', 'Admin Next.js : activation premium, stats, logs, support.'],
        ['Portail partenaire', 'Espace de parrainage avec suivi des commissions.'],
        ['Stratégie', 'Étude de marché, pricing, scénarios de démo, prospection automatisée.'],
      ],
    },
    en: {
      tag: 'A cash register that works without a network.',
      contexte:
        "In Niamey, small shops write their sales in a notebook: no reliable history, no debt tracking. Existing POS apps assume a permanent connection and a subscription they can't afford.",
      etude:
        "A native Android app (Kotlin + Jetpack Compose), local-first: SQLite is the source of truth, Supabase syncs in the background as soon as the network returns. APK distributed off the Play Store, Bluetooth receipt printing, barcode lookup via Open Food Facts, 14-day free trial then paywall.",
      apports: [
        ['Identity', 'Logo (6 variations), app icon, landing page.'],
        ['Android app', 'Point of sale, products, clients, reports, debts, barcode scan.'],
        ['Back-office', 'Next.js admin: premium activation, stats, logs, support.'],
        ['Partner portal', 'Referral space with commission tracking.'],
        ['Strategy', 'Market study, pricing, demo scenarios, automated prospecting.'],
      ],
    },
  },

  {
    slug: 'misterall',
    name: 'MisterAll',
    year: '2025',
    url: 'https://github.com/ahmadsouleymane/MisterAll',
    role: { fr: 'Conception & développement', en: 'Design & development' },
    stack: ['React', 'Vite', 'PWA', 'React Native', 'Express', 'MongoDB', 'KaTeX'],
    palette: {
      bg: '#0A0A0A', // noir profond
      surface: '#121212',
      primary: '#FFFF5C', // jaune signature
      accent: '#FFFF5C',
      fg: '#FFFFFF',
      muted: '#A3A3A3',
    },
    fr: {
      tag: 'Apprendre, partager, réviser — partout, même hors ligne.',
      contexte:
        "Un espace pour créer des cours et les partager : fiches de révision, quiz, flashcards. Les élèves doivent y accéder depuis un téléphone, souvent avec une connexion instable.",
      etude:
        "Un monorepo multi-plateforme : web PWA + app React Native + API Express/MongoDB. Support des mathématiques (KaTeX), édition en markdown, PDF, partage par lien public, installation hors ligne (PWA), authentification Firebase.",
      apports: [
        ['Architecture', 'Monorepo web + mobile + API, partageant la même logique.'],
        ['Web (PWA)', 'Catalogue de cours, fiches, quiz, flashcards, chat — installable hors ligne.'],
        ['Mobile', 'App React Native/Expo pour réviser partout.'],
        ['Outils pédagogiques', 'Éditeur markdown + KaTeX, quiz, flashcards, partage par lien.'],
      ],
    },
    en: {
      tag: 'Learn, share, revise — anywhere, even offline.',
      contexte:
        "A space to create and share courses: revision sheets, quizzes, flashcards. Students need access from a phone, often on an unstable connection.",
      etude:
        "A multi-platform monorepo: web PWA + React Native app + Express/MongoDB API. Math support (KaTeX), markdown editing, PDF, public link sharing, offline installation (PWA), Firebase authentication.",
      apports: [
        ['Architecture', 'Web + mobile + API monorepo, sharing one logic.'],
        ['Web (PWA)', 'Course catalogue, sheets, quizzes, flashcards, chat — installable offline.'],
        ['Mobile', 'React Native/Expo app to revise anywhere.'],
        ['Learning tools', 'Markdown + KaTeX editor, quizzes, flashcards, link sharing.'],
      ],
    },
  },
]
