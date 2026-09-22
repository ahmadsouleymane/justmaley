/**
 * reponse.js — proposition de réponses à un message de prospect.
 *
 * Le prospect a répondu : on demande à un modèle de langage de proposer
 * plusieurs réponses prêtes à envoyer. Le modèle s'appuie sur deux choses :
 *   - l'offre de JustMaley (config/services.json), pour ne proposer que ce
 *     qui existe réellement ;
 *   - la fiche du prospect (catégorie, note, site, horaires), pour que la
 *     réponse parle de SON commerce et pas d'un commerce générique.
 *
 * Le modèle ne décide de rien : il propose, l'utilisateur choisit et envoie.
 */

import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';

import { RACINE } from './config.js';

/** Point d'entrée de l'API DeepSeek (compatible OpenAI). */
const URL_API = 'https://api.deepseek.com/chat/completions';

/** Modèle utilisé : le modèle de discussion généraliste. */
const MODELE = 'deepseek-chat';

/** Délai maximum accordé au modèle (ms). */
const TIMEOUT_MS = 60000;

/** Nombre de réponses proposées. */
const NB_SUGGESTIONS = 3;

/**
 * Charge la description de l'offre JustMaley.
 * @returns {Object|null} Contenu de config/services.json, ou null si absent.
 */
export function chargerServices() {
  const chemin = path.join(RACINE, 'config', 'services.json');
  if (!existsSync(chemin)) return null;
  try {
    return JSON.parse(readFileSync(chemin, 'utf8'));
  } catch {
    return null;
  }
}

/**
 * Met l'offre en texte lisible pour le modèle.
 * @param {Object} services - Contenu de config/services.json.
 * @returns {string}
 */
function decrireOffre(services) {
  if (!services) return '';

  const lignes = [`Studio : ${services.studio?.nom} (${services.studio?.ville})`];
  lignes.push(services.studio?.positionnement || '');

  for (const offre of services.offres || []) {
    lignes.push(`\n${offre.pilier} — ${offre.promesse}`);
    for (const point of offre.contenu || []) lignes.push(`  - ${point}`);
    if (offre.niveaux) {
      for (const niveau of offre.niveaux) {
        lignes.push(`  - Formule ${niveau.nom} : ${niveau.prix}${niveau.recommande ? ' (recommandée)' : ''}`);
      }
    }
    if (offre.prix) lignes.push(`  - Prix : ${offre.prix}`);
  }

  if (services.arguments_cles?.length) {
    lignes.push('\nArguments qui portent :');
    for (const a of services.arguments_cles) lignes.push(`  - ${a}`);
  }

  return lignes.join('\n');
}

/**
 * Met la fiche du prospect en texte lisible pour le modèle.
 * @param {Object} prospect - Fiche issue du scraper.
 * @returns {string}
 */
function decrireProspect(prospect) {
  if (!prospect) return 'Aucune fiche associée : le commerce n\'est connu que par son message.';

  const champs = [
    ['Nom', prospect.nom],
    ['Catégorie', prospect.categorie],
    ['Adresse', prospect.adresse],
    ['Note Google', prospect.note],
    ['Nombre d\'avis', prospect.nb_avis],
    ['Site web', prospect.site_web || 'aucun'],
    ['Horaires', prospect.horaires],
  ];

  return champs
    .filter(([, valeur]) => valeur !== null && valeur !== undefined && valeur !== '')
    .map(([label, valeur]) => `${label} : ${valeur}`)
    .join('\n');
}

/**
 * Construit les instructions données au modèle.
 * @param {Object} services - Offre JustMaley.
 * @returns {string}
 */
function instructionsSysteme(services) {
  const regles = (services?.regles_de_redaction || [])
    .map((r) => `- ${r}`)
    .join('\n');

  return [
    'Tu écris des messages WhatsApp pour un studio digital qui prospecte des commerces au Niger.',
    'Tu ne vends rien toi-même : tu rédiges, pour un commercial, plusieurs réponses qu\'il choisira d\'envoyer.',
    '',
    'Offre du studio :',
    decrireOffre(services),
    '',
    'Règles de rédaction, à respecter absolument :',
    regles,
    '',
    'Tu réponds uniquement en JSON, au format :',
    '{"reponses":[{"titre":"...","texte":"..."}]}',
    'Le champ « titre » est un repère court (3 à 5 mots) qui décrit l\'angle de la réponse.',
    'Le champ « texte » est le message prêt à envoyer, avec ses retours à la ligne.',
  ].join('\n');
}

/**
 * Construit la demande envoyée au modèle.
 * @param {Object} params
 * @param {string} params.message - Message reçu du prospect.
 * @param {Object} params.prospect - Fiche du prospect.
 * @param {string} [params.contexte] - Échanges précédents, si connus.
 * @param {string} [params.consigne] - Indication libre de l'utilisateur.
 * @returns {string}
 */
function demandeUtilisateur({ message, prospect, contexte, consigne }) {
  const parties = [`Fiche du commerce :\n${decrireProspect(prospect)}`];

  if (contexte) parties.push(`Historique de la conversation :\n${contexte}`);

  parties.push(`Dernier message reçu du prospect :\n"""\n${message}\n"""`);

  if (consigne) parties.push(`Indication de l'utilisateur pour cette réponse : ${consigne}`);

  parties.push(
    `Propose ${NB_SUGGESTIONS} réponses d'angles différents (par exemple : une qui creuse le besoin, ` +
    'une qui propose de montrer un aperçu, une plus courte et directe). ' +
    'Chaque réponse doit pouvoir être envoyée telle quelle.'
  );

  return parties.join('\n\n');
}

/**
 * Interroge DeepSeek et renvoie les réponses proposées.
 *
 * @param {Object} params
 * @param {string} params.message - Message reçu du prospect.
 * @param {Object} [params.prospect] - Fiche du prospect.
 * @param {string} [params.contexte] - Échanges précédents.
 * @param {string} [params.consigne] - Indication libre.
 * @returns {Promise<Array<{titre: string, texte: string}>>}
 * @throws {Error} si la clé manque, si l'API échoue ou si la réponse est illisible.
 */
export async function proposerReponses({ message, prospect, contexte, consigne }) {
  const cle = process.env.DEEPSEEK_API_KEY;
  if (!cle) {
    throw new Error(
      'Clé DeepSeek absente. Ajoutez DEEPSEEK_API_KEY dans le fichier .env à la racine du projet.'
    );
  }
  if (!message || !message.trim()) {
    throw new Error('Aucun message de prospect à traiter.');
  }

  const services = chargerServices();
  const controleur = new AbortController();
  const minuteur = setTimeout(() => controleur.abort(), TIMEOUT_MS);

  let reponse;
  try {
    reponse = await fetch(URL_API, {
      method: 'POST',
      signal: controleur.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${cle}`,
      },
      body: JSON.stringify({
        model: MODELE,
        messages: [
          { role: 'system', content: instructionsSysteme(services) },
          { role: 'user', content: demandeUtilisateur({ message, prospect, contexte, consigne }) },
        ],
        // Le modèle doit produire du JSON exploitable, pas du texte libre.
        response_format: { type: 'json_object' },
        temperature: 0.8,
      }),
    });
  } catch (err) {
    clearTimeout(minuteur);
    if (err.name === 'AbortError') {
      throw new Error(`Le modèle n'a pas répondu en ${TIMEOUT_MS / 1000} secondes.`);
    }
    throw new Error(`Impossible de joindre DeepSeek : ${err.message}`);
  }
  clearTimeout(minuteur);

  if (!reponse.ok) {
    const corps = await reponse.text().catch(() => '');
    // Les erreurs d'authentification méritent un message dédié : sans ça,
    // l'utilisateur cherche un bug dans le code au lieu de sa clé.
    if (reponse.status === 401 || reponse.status === 403) {
      throw new Error('Clé DeepSeek refusée. Vérifiez DEEPSEEK_API_KEY dans le fichier .env.');
    }
    throw new Error(`DeepSeek a répondu ${reponse.status} : ${corps.slice(0, 200)}`);
  }

  const donnees = await reponse.json();
  const contenu = donnees?.choices?.[0]?.message?.content;
  if (!contenu) {
    throw new Error('Réponse vide du modèle.');
  }

  let parse;
  try {
    parse = JSON.parse(contenu);
  } catch {
    throw new Error('Le modèle n\'a pas renvoyé du JSON valide.');
  }

  const reponses = Array.isArray(parse.reponses) ? parse.reponses : [];
  return reponses
    .filter((r) => r && typeof r.texte === 'string' && r.texte.trim())
    .map((r) => ({
      titre: String(r.titre || 'Réponse').slice(0, 60),
      texte: r.texte.trim(),
    }));
}
