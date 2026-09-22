/**
 * whatsapp.js — suivi des contacts WhatsApp.
 *
 * Le scraper produit des fiches, `scripts/verifier-whatsapp.js` dit lesquelles
 * sont joignables. Ce module tient le troisième morceau : **qui a déjà été
 * contacté**, pour ne pas relancer deux fois le même commerce et pour savoir
 * où reprendre demain.
 *
 * Le registre est indexé par numéro international, pas par fiche ni par
 * session : un commerce contacté le 21 septembre reste marqué si une session
 * ultérieure le remonte. C'est ce qui rend le suivi utilisable sur la durée.
 */

import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/** Statuts d'avancement d'un contact. */
export const STATUTS_CONTACT = ['a-contacter', 'contacte', 'repondu', 'client', 'refus'];

/**
 * Normalise un numéro au format international sans « + » (attendu par wa.me).
 * Les numéros locaux nigériens (8 chiffres) reçoivent l'indicatif 227.
 *
 * Version de référence : `scripts/verifier-whatsapp.js` et le frontend
 * s'alignent sur celle-ci.
 *
 * @param {string} telephone - Numéro brut extrait de la fiche.
 * @returns {string} Numéro normalisé, ou "" si aucun chiffre exploitable.
 */
export function formatInternational(telephone) {
  let tel = String(telephone || '').replace(/[^\d+]/g, '');
  if (!tel) return '';
  if (tel.startsWith('+')) tel = tel.slice(1);
  else if (tel.startsWith('00')) tel = tel.slice(2);
  if (tel.startsWith('227')) return tel;
  if (/^\d{8}$/.test(tel)) return '227' + tel;
  return tel;
}

/**
 * Registre des contacts WhatsApp, persisté en JSON.
 * Écritures atomiques : jamais de fichier tronqué en cas d'arrêt brutal.
 */
export class RegistreContacts {
  /**
   * @param {string} cheminFichier - Chemin du fichier JSON.
   */
  constructor(cheminFichier) {
    this.chemin = cheminFichier;
    this.contacts = this._charger();
  }

  /** @returns {Object<string, Object>} Registre indexé par numéro. */
  _charger() {
    if (!existsSync(this.chemin)) return {};
    try {
      const brut = JSON.parse(readFileSync(this.chemin, 'utf8'));
      return brut && typeof brut === 'object' && !Array.isArray(brut) ? brut : {};
    } catch {
      return {};
    }
  }

  /** Écrit le fichier de façon atomique. */
  _enregistrer() {
    mkdirSync(path.dirname(this.chemin), { recursive: true });
    const temporaire = `${this.chemin}.tmp`;
    writeFileSync(temporaire, JSON.stringify(this.contacts, null, 2), 'utf8');
    renameSync(temporaire, this.chemin);
  }

  /** @returns {Object<string, Object>} Registre complet. */
  tout() {
    return this.contacts;
  }

  /**
   * Met à jour le suivi d'un numéro, en le créant s'il n'existe pas encore.
   *
   * @param {string} numero - Numéro international (clé du registre).
   * @param {Object} champs - Champs à modifier.
   * @param {string} [champs.nom] - Nom du commerce.
   * @param {string} [champs.categorie] - Catégorie métier.
   * @param {string} [champs.statut] - Nouveau statut (voir STATUTS_CONTACT).
   * @param {string} [champs.note] - Note libre.
   * @param {string} [champs.session] - Session Maps d'origine.
   * @param {string} [champs.dateIso] - Date du jour (AAAA-MM-JJ).
   * @returns {Object|null} Le contact mis à jour, ou null si le numéro est invalide.
   */
  maj(numero, champs = {}) {
    const cle = formatInternational(numero);
    if (!cle) return null;

    const contact = this.contacts[cle] || {
      numero: cle,
      nom: '',
      categorie: '',
      statut: 'a-contacter',
      date_contact: '',
      date_statut: '',
      note: '',
      session: '',
    };

    if (typeof champs.nom === 'string' && champs.nom.trim()) contact.nom = champs.nom.trim();
    if (typeof champs.categorie === 'string' && champs.categorie.trim()) {
      contact.categorie = champs.categorie.trim();
    }
    if (typeof champs.session === 'string' && champs.session.trim()) {
      contact.session = champs.session.trim();
    }
    if (typeof champs.note === 'string') contact.note = champs.note.trim();

    if (STATUTS_CONTACT.includes(champs.statut)) {
      contact.statut = champs.statut;
      contact.date_statut = champs.dateIso || '';
      // On horodate le premier passage à « contacté » : c'est lui qui sert à
      // compter la file du jour et à repérer les relances en retard.
      if (champs.statut === 'contacte' && !contact.date_contact) {
        contact.date_contact = champs.dateIso || '';
      }
    }

    this.contacts[cle] = contact;
    this._enregistrer();
    return contact;
  }

  /**
   * Supprime le suivi d'un numéro (le remet « jamais contacté »).
   * @param {string} numero - Numéro international.
   * @returns {boolean} true si une entrée a été retirée.
   */
  supprimer(numero) {
    const cle = formatInternational(numero);
    if (!cle || !(cle in this.contacts)) return false;
    delete this.contacts[cle];
    this._enregistrer();
    return true;
  }
}

/** Colonnes de l'export CSV du suivi WhatsApp. */
export const COLONNES_CONTACTS = [
  'numero',
  'nom',
  'categorie',
  'statut',
  'date_contact',
  'date_statut',
  'note',
  'session',
];

/**
 * Sérialise le registre en CSV (avec BOM, ouvrable dans Excel).
 * @param {Object<string, Object>} contacts - Registre indexé par numéro.
 * @returns {string}
 */
export function contactsVersCsv(contacts) {
  const echapper = (valeur) => {
    if (valeur === null || valeur === undefined) return '';
    const texte = String(valeur);
    return /[",\n\r]/.test(texte) ? `"${texte.replace(/"/g, '""')}"` : texte;
  };
  const lignes = [COLONNES_CONTACTS.join(',')];
  for (const contact of Object.values(contacts)) {
    lignes.push(COLONNES_CONTACTS.map((c) => echapper(contact[c])).join(','));
  }
  return '﻿' + lignes.join('\n') + '\n';
}
