/**
 * social.js — prospection par réseaux sociaux (Facebook, Instagram, TikTok).
 *
 * Contrairement à Google Maps, ces plateformes n'exposent **aucune API
 * publique** permettant de lister les commerces d'une ville : le module ne
 * scrape donc rien. Il tient le registre des profils repérés à la main
 * (ou via le collecteur du navigateur) et fabrique, pour chacun, le lien
 * d'ouverture du message privé ainsi que les amorces de recherche qui
 * permettent de les trouver.
 *
 * Toutes les données vivent dans `data/output/reseaux.json`.
 */

import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/** Plateformes gérées. */
export const PLATEFORMES = ['facebook', 'instagram', 'tiktok'];

/** Statuts d'avancement d'un contact. */
export const STATUTS = ['a-contacter', 'contacte', 'repondu', 'client', 'refus'];

/**
 * Segments d'URL qui ne désignent jamais un profil de commerce.
 * Partagés entre le back (parsing) et exposés pour le collecteur front.
 */
const SEGMENTS_EXCLUS = {
  facebook: new Set([
    'search', 'watch', 'marketplace', 'reel', 'reels', 'photo', 'photos', 'video',
    'videos', 'groups', 'hashtag', 'stories', 'story', 'p', 'share', 'sharer',
    'login', 'help', 'policies', 'privacy', 'settings', 'ads', 'business',
    'developers', 'gaming', 'friends', 'bookmarks', 'notifications', 'messages',
    'events', 'about', 'legal', 'careers', 'latest', 'live',
  ]),
  instagram: new Set([
    'p', 'reel', 'reels', 'explore', 'stories', 'story', 'accounts', 'direct',
    'tv', 'about', 'legal', 'developer', 'web', 'challenge',
  ]),
  tiktok: new Set(['video', 'tag', 'music', 'discover', 'foryou', 'live', 'search']),
};

/** Hôtes acceptés par plateforme (après retrait du sous-domaine). */
const HOTES = {
  facebook: new Set(['facebook.com', 'fb.com', 'fb.me']),
  instagram: new Set(['instagram.com']),
  tiktok: new Set(['tiktok.com']),
};

/* ------------------------------------------------------------------ */
/* Normalisation                                                       */
/* ------------------------------------------------------------------ */

/**
 * Retire les accents et passe en minuscules (sert aux hashtags et aux clés).
 * @param {string} texte - Texte brut.
 * @returns {string}
 */
export function sansAccent(texte) {
  return String(texte || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Nettoie un identifiant de profil : minuscules, sans « @ » ni « / ».
 * @param {string} brut - Identifiant brut.
 * @returns {string}
 */
export function nettoyerHandle(brut) {
  return String(brut || '').trim().replace(/^@+/, '').replace(/\/+$/, '').toLowerCase();
}

/* ------------------------------------------------------------------ */
/* Analyse d'une ligne (URL, @handle ou pseudo nu)                     */
/* ------------------------------------------------------------------ */

/**
 * Devine la plateforme à partir d'un fragment de texte.
 * @param {string} texte - Ligne brute.
 * @returns {'facebook'|'instagram'|'tiktok'|''}
 */
export function devinerPlateforme(texte) {
  const t = String(texte || '').toLowerCase();
  if (/facebook\.com|fb\.com|fb\.me|\bmessenger\b/.test(t)) return 'facebook';
  if (/instagram\.com|\binsta\b/.test(t)) return 'instagram';
  if (/tiktok\.com|\btik\s?tok\b/.test(t)) return 'tiktok';
  return '';
}

/**
 * Découpe un chemin d'URL en segments utiles.
 * @param {string} chemin - pathname de l'URL.
 * @returns {Array<string>}
 */
function segments(chemin) {
  return String(chemin || '').split('/').filter(Boolean);
}

/**
 * Construit la fiche technique d'un profil (URL canonique + lien de message).
 *
 * @param {'facebook'|'instagram'|'tiktok'} plateforme - Plateforme détectée.
 * @param {string} handle - Identifiant du profil.
 * @param {string} [id] - Identifiant numérique (Facebook `profile.php?id=`).
 * @returns {{url: string, dm: string, dmPrefill: boolean}}
 *   `dm` = lien qui ouvre la conversation ; `dmPrefill` = vrai si la
 *   plateforme accepte un texte pré-rempli dans l'URL (WhatsApp seulement).
 */
export function liensProfil(plateforme, handle, id = '') {
  if (plateforme === 'facebook') {
    if (id) {
      return {
        url: `https://www.facebook.com/profile.php?id=${id}`,
        dm: `https://www.facebook.com/messages/t/${id}`,
        dmPrefill: false,
      };
    }
    return {
      url: `https://www.facebook.com/${handle}`,
      dm: `https://m.me/${handle}`,
      dmPrefill: false,
    };
  }
  if (plateforme === 'instagram') {
    return {
      url: `https://www.instagram.com/${handle}/`,
      dm: `https://ig.me/m/${handle}`,
      dmPrefill: false,
    };
  }
  // TikTok n'expose aucun lien direct vers la messagerie : on ouvre le profil,
  // l'utilisateur appuie sur « Message ».
  return {
    url: `https://www.tiktok.com/@${handle}`,
    dm: `https://www.tiktok.com/@${handle}`,
    dmPrefill: false,
  };
}

/**
 * Analyse une ligne saisie par l'utilisateur et en extrait un profil.
 *
 * Accepte : une URL complète, un `@pseudo`, ou un pseudo nu accompagné d'une
 * plateforme connue. Renvoie `null` si la ligne ne désigne pas un profil de
 * commerce (groupe, recherche, vidéo isolée, lien de partage…).
 *
 * @param {string} ligne - Ligne brute du presse-papiers.
 * @param {'facebook'|'instagram'|'tiktok'|''} [plateformeDefaut] - Plateforme forcée.
 * @returns {{plateforme: string, handle: string, url: string, dm: string,
 *   dmPrefill: boolean, id: string}|null}
 */
export function analyserLigne(ligne, plateformeDefaut = '') {
  const brut = String(ligne || '').trim();
  if (!brut) return null;

  // Cas d'une URL : on la découpe réellement plutôt que de la deviner.
  if (/^https?:\/\//i.test(brut) || /^(www\.|m\.|web\.)?(facebook|instagram|tiktok|fb)\./i.test(brut)) {
    let u;
    try {
      u = new URL(/^https?:\/\//i.test(brut) ? brut : `https://${brut}`);
    } catch {
      return null;
    }
    const hote = u.hostname.replace(/^(www|m|web|mbasic|mobile)\./i, '').toLowerCase();
    const plateforme = PLATEFORMES.find((p) => HOTES[p].has(hote));
    if (!plateforme) return null;

    const seg = segments(u.pathname);

    // Facebook : /profile.php?id=123456
    if (plateforme === 'facebook' && seg[0] === 'profile.php') {
      const id = u.searchParams.get('id') || '';
      if (!/^\d+$/.test(id)) return null;
      return { plateforme, handle: id, id, ...liensProfil('facebook', id, id) };
    }

    if (!seg.length || SEGMENTS_EXCLUS[plateforme].has(seg[0].toLowerCase())) return null;

    // Facebook : /pages/Nom/123456 → on garde l'identifiant numérique, seul
    // fiable pour ouvrir la conversation.
    if (plateforme === 'facebook' && seg[0] === 'pages' && /^\d+$/.test(seg[2] || '')) {
      const id = seg[2];
      return { plateforme, handle: id, id, ...liensProfil('facebook', id, id) };
    }

    const handle = nettoyerHandle(plateforme === 'tiktok' ? seg[0].replace(/^@/, '') : seg[0]);
    if (!handle || !/^[a-z0-9._-]+$/.test(handle)) return null;
    return { plateforme, handle, id: '', ...liensProfil(plateforme, handle) };
  }

  // Cas d'un @pseudo ou d'un pseudo nu : la plateforme doit être connue.
  const plateforme = plateformeDefaut || devinerPlateforme(brut);
  if (!plateforme) return null;
  const handle = nettoyerHandle(brut);
  if (!handle || !/^[a-z0-9._-]+$/.test(handle)) return null;
  return { plateforme, handle, id: '', ...liensProfil(plateforme, handle) };
}

/**
 * Clé de déduplication d'un profil : plateforme + identifiant.
 * @param {{plateforme: string, handle: string, nom?: string}} profil - Profil analysé.
 * @returns {string}
 */
export function cleSocial(profil) {
  const handle = nettoyerHandle(profil.handle);
  if (handle) return `${profil.plateforme}:${handle}`;
  return `${profil.plateforme}:nom:${sansAccent(profil.nom || '').trim()}`;
}

/* ------------------------------------------------------------------ */
/* Amorces de recherche (« où chercher »)                              */
/* ------------------------------------------------------------------ */

/**
 * Hashtags Instagram utiles, quand le nom de la catégorie en donne un mauvais.
 * La clé est la catégorie de config/requetes.json, sans accents.
 */
const HASHTAGS = {
  'salon-coiffure': 'coiffure',
  'institut-beaute': 'beaute',
  'auto-ecole': 'autoecole',
  'cabinet-medical': 'sante',
  'cabinet-dentaire': 'dentiste',
  'ecole-privee': 'ecole',
  'pieces-auto': 'piecesauto',
  'location-voiture': 'locationvoiture',
  'lavage-auto': 'lavageauto',
  'electromenager': 'electromenager',
  'fast-food': 'fastfood',
  'transfert-argent': 'transfertargent',
  'bureau-change': 'change',
  'salle-sport': 'sport',
  'station-service': 'station',
  'garage-auto': 'garage',
  'studio-photo': 'photographe',
  'supermarche': 'supermarche',
  'vetements': 'mode',
  'agence-voyage': 'voyage',
  'hotel': 'hotel',
  'cafe': 'cafe',
  'creche': 'creche',
  'ong': 'ong',
  'btp': 'btp',
};

/**
 * Construit les liens de recherche à ouvrir pour trouver les commerces d'une
 * catégorie sur les trois réseaux. C'est le point de départ du repérage :
 * on ouvre la recherche, on parcourt, on colle les profils dans l'import.
 *
 * @param {Array<string>} categories - Catégories (ex. « salon-coiffure »).
 * @param {string} [ville] - Ville cible.
 * @returns {Array<{categorie: string, motCle: string, facebook: string,
 *   instagram: string, tiktok: string}>}
 */
export function amorcesRecherche(categories, ville = 'Niamey') {
  const vues = new Set();
  const amorces = [];

  for (const categorie of categories) {
    if (vues.has(categorie)) continue;
    vues.add(categorie);

    const motCle = String(categorie).replace(/-/g, ' ');
    const slug = sansAccent(categorie).replace(/[^a-z0-9]/g, '');
    const tag = HASHTAGS[sansAccent(categorie)] || slug;
    const requete = encodeURIComponent(`${motCle} ${ville}`);

    amorces.push({
      categorie,
      motCle,
      facebook: `https://www.facebook.com/search/pages/?q=${requete}`,
      instagram: `https://www.instagram.com/explore/tags/${tag}${sansAccent(ville)}/`,
      tiktok: `https://www.tiktok.com/search?q=${requete}`,
    });
  }
  return amorces;
}

/* ------------------------------------------------------------------ */
/* Stockage                                                            */
/* ------------------------------------------------------------------ */

/**
 * Analyse une URL de site web issue de Google Maps : si le site est en réalité
 * une page Facebook/Instagram/TikTok, on en tire le profil.
 *
 * @param {string} siteWeb - Champ `site_web` d'une fiche Maps.
 * @returns {ReturnType<typeof analyserLigne>} Profil, ou null.
 */
export function profilDepuisSite(siteWeb) {
  const url = String(siteWeb || '').trim();
  if (!url) return null;
  if (!/facebook\.com|fb\.me|instagram\.com|tiktok\.com/i.test(url)) return null;
  return analyserLigne(url);
}

/**
 * Registre des prospects sociaux, persisté en JSON.
 * Les écritures sont atomiques (fichier temporaire puis renommage) pour ne
 * jamais laisser un fichier tronqué.
 */
export class RegistreSocial {
  /**
   * @param {string} cheminFichier - Chemin du fichier JSON.
   */
  constructor(cheminFichier) {
    this.chemin = cheminFichier;
    this.prospects = this._charger();
  }

  /** @returns {Array<Object>} */
  _charger() {
    if (!existsSync(this.chemin)) return [];
    try {
      const brut = JSON.parse(readFileSync(this.chemin, 'utf8'));
      return Array.isArray(brut) ? brut : [];
    } catch {
      return [];
    }
  }

  /** Écrit le fichier de façon atomique. */
  _enregistrer() {
    mkdirSync(path.dirname(this.chemin), { recursive: true });
    const temporaire = `${this.chemin}.tmp`;
    writeFileSync(temporaire, JSON.stringify(this.prospects, null, 2), 'utf8');
    renameSync(temporaire, this.chemin);
  }

  /** @returns {Array<Object>} Tous les prospects, contacts récents d'abord. */
  tout() {
    return this.prospects;
  }

  /**
   * Ajoute des profils en lot, en ignorant les doublons et les lignes floues.
   *
   * @param {Array<string>} lignes - Lignes brutes (URL, @pseudo…).
   * @param {Object} [contexte] - Champs communs appliqués à chaque ajout.
   * @param {string} [contexte.plateforme] - Plateforme forcée.
   * @param {string} [contexte.nom] - Nom du commerce (ajout d'une seule ligne).
   * @param {string} [contexte.categorie] - Catégorie métier.
   * @param {string} [contexte.ville] - Ville.
   * @param {string} [contexte.source] - Provenance du prospect.
   * @param {string} [contexte.dateIso] - Date d'ajout (AAAA-MM-JJ).
   * @returns {{ajoutes: Array<Object>, doublons: number, rejetes: Array<string>}}
   */
  ajouterLot(lignes, contexte = {}) {
    const existantes = new Set(this.prospects.map((p) => cleSocial(p)));
    const ajoutes = [];
    const rejetes = [];
    let doublons = 0;

    for (const ligne of lignes) {
      const analyse = analyserLigne(ligne, contexte.plateforme || '');
      if (!analyse) {
        if (String(ligne).trim()) rejetes.push(String(ligne).trim());
        continue;
      }
      const cle = cleSocial(analyse);
      if (existantes.has(cle)) {
        doublons += 1;
        continue;
      }
      existantes.add(cle);

      const prospect = {
        id: cle,
        nom: String(contexte.nom || '').trim(),
        plateforme: analyse.plateforme,
        handle: analyse.handle,
        url: analyse.url,
        dm: analyse.dm,
        telephone: '',
        categorie: contexte.categorie || '',
        ville: contexte.ville || 'Niamey',
        abonnes: '',
        statut: 'a-contacter',
        note: '',
        source: contexte.source || 'Ajout manuel',
        date_ajout: contexte.dateIso || '',
        date_contact: '',
      };
      this.prospects.push(prospect);
      ajoutes.push(prospect);
    }

    if (ajoutes.length) this._enregistrer();
    return { ajoutes, doublons, rejetes };
  }

  /**
   * Met à jour les champs modifiables d'un prospect.
   *
   * @param {string} id - Identifiant (`plateforme:handle`).
   * @param {Object} champs - Champs à modifier.
   * @param {string} [champs.statut] - Nouveau statut.
   * @param {string} [champs.dateIso] - Date du jour (pour `date_contact`).
   * @returns {Object|null} Le prospect mis à jour, ou null s'il est inconnu.
   */
  maj(id, champs = {}) {
    const prospect = this.prospects.find((p) => p.id === id);
    if (!prospect) return null;

    if (typeof champs.nom === 'string') prospect.nom = champs.nom.trim();
    if (typeof champs.telephone === 'string') prospect.telephone = champs.telephone.trim();
    if (typeof champs.categorie === 'string') prospect.categorie = champs.categorie.trim();
    if (typeof champs.abonnes === 'string') prospect.abonnes = champs.abonnes.trim();
    if (typeof champs.note === 'string') prospect.note = champs.note.trim();

    if (STATUTS.includes(champs.statut)) {
      prospect.statut = champs.statut;
      // On horodate le premier passage au statut « contacté ».
      if (champs.statut === 'contacte' && !prospect.date_contact) {
        prospect.date_contact = champs.dateIso || '';
      }
    }

    this._enregistrer();
    return prospect;
  }

  /**
   * Supprime un prospect.
   * @param {string} id - Identifiant.
   * @returns {boolean} true si une fiche a été retirée.
   */
  supprimer(id) {
    const avant = this.prospects.length;
    this.prospects = this.prospects.filter((p) => p.id !== id);
    if (this.prospects.length === avant) return false;
    this._enregistrer();
    return true;
  }
}

/** Colonnes de l'export CSV des prospects sociaux. */
export const COLONNES_SOCIAL = [
  'nom',
  'plateforme',
  'handle',
  'categorie',
  'telephone',
  'abonnes',
  'statut',
  'url',
  'note',
  'source',
  'date_ajout',
  'date_contact',
];

/**
 * Sérialise les prospects sociaux en CSV (avec BOM, ouvrable dans Excel).
 * @param {Array<Object>} prospects - Fiches à exporter.
 * @returns {string}
 */
export function socialVersCsv(prospects) {
  const echapper = (valeur) => {
    if (valeur === null || valeur === undefined) return '';
    const texte = String(valeur);
    return /[",\n\r]/.test(texte) ? `"${texte.replace(/"/g, '""')}"` : texte;
  };
  const lignes = [COLONNES_SOCIAL.join(',')];
  for (const p of prospects) {
    lignes.push(COLONNES_SOCIAL.map((c) => echapper(p[c])).join(','));
  }
  return '﻿' + lignes.join('\n') + '\n';
}
