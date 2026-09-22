/**
 * whatsapp.js — panneau « Prospection WhatsApp ».
 *
 * Construit la file de travail à partir des fiches Google Maps : on ne garde
 * que les numéros confirmés sur WhatsApp, on écarte ceux déjà contactés, on
 * trie par intérêt, et on ouvre wa.me avec le message déjà écrit.
 *
 * Le suivi est indexé par numéro (API /api/contacts), pas par fiche : un
 * commerce marqué « contacté » le reste même si une session ultérieure le
 * remonte.
 *
 * Aucun framework : JavaScript navigateur pur, comme app.js.
 */

const etatWa = {
  prospects: [],      // fiches Maps de la session choisie
  verifications: {},  // numero international → { wa, profil }
  contacts: {},       // numero international → { statut, date_contact, note… }
};

/** Libellés des statuts, alignés sur STATUTS_CONTACT côté serveur. */
const NOM_STATUT_WA = {
  'a-contacter': 'À contacter',
  contacte: 'Contacté',
  repondu: 'A répondu',
  client: 'Client',
  refus: 'Refusé',
};

/** Nombre de jours après lequel un contact sans réponse mérite une relance. */
const DELAI_RELANCE_JOURS = 7;

/**
 * Message par défaut. La phrase portant {note} et {avis} disparaît d'elle-même
 * quand la donnée manque : le texte reste juste dans tous les cas.
 * Exposé en global pour qu'app.js envoie exactement le même message.
 */
const MESSAGE_WA_DEFAUT =
  'Bonjour {nom} 👋\n\n' +
  "Je suis tombé sur votre fiche en cherchant des {categorie} à {ville} — " +
  '{note} étoiles sur {avis} avis, ça parle tout seul.\n\n' +
  'Je suis de JustMaley : on aide les commerces de Niamey à se faire trouver ' +
  'en ligne (site, fiche Google, réseaux) et à transformer les visites en clients.\n\n' +
  'Est-ce que je peux vous en dire 2 mots ? Si ça ne vous intéresse pas, ' +
  'dites-le moi simplement, je ne vous relancerai pas.\n\n' +
  'Bonne journée';

/** Même clé que celle lue par app.js : un seul message pour les deux tableaux. */
const CLE_MESSAGE_WA = 'prospection.messageWhatsapp.v5';
const CLE_QUOTA = 'prospection.quotaJour';

/* ------------------------------------------------------------------ */
/* Initialisation                                                      */
/* ------------------------------------------------------------------ */

document.addEventListener('DOMContentLoaded', async () => {
  relierEvenementsWa();
  initialiserMessageWa();
  initialiserGenerateurLien();
  await chargerRunsWa();
  await chargerVerificationsWa();
  await chargerContactsWa();
  await chargerProspectsWa();
});

function relierEvenementsWa() {
  $('#selectRunWhatsapp').addEventListener('change', chargerProspectsWa);
  $('#btnExportContacts').addEventListener('click', () => window.open('/api/contacts/export?type=csv', '_blank'));

  // Ces réglages sont des préférences de travail : on les garde.
  const quota = $('#quotaJour');
  quota.value = localStorage.getItem(CLE_QUOTA) || '25';
  quota.addEventListener('input', () => {
    localStorage.setItem(CLE_QUOTA, quota.value);
    rendreTableauWa();
  });

  for (const id of ['#masquerContactes', '#relancesSeulement', '#sansSiteSeulement']) {
    $(id).addEventListener('change', rendreTableauWa);
  }
}

/* ------------------------------------------------------------------ */
/* Chargement                                                          */
/* ------------------------------------------------------------------ */

async function chargerRunsWa() {
  const select = $('#selectRunWhatsapp');
  try {
    const rep = await fetch('/api/resultats');
    const { runs } = await rep.json();
    select.innerHTML = '<option value="">Toutes les sessions</option>';
    for (const run of runs) {
      const option = document.createElement('option');
      option.value = run.date;
      option.textContent = `${run.date} (${run.nbFiches} fiche(s))`;
      select.appendChild(option);
    }
    // Une seule session : inutile de la faire choisir, on l'ouvre directement.
    if (runs.length === 1) select.value = runs[0].date;
  } catch {
    select.innerHTML = '<option value="">Aucune session</option>';
  }
}

/**
 * Charge les fiches de la session choisie. « Toutes les sessions » agrège
 * l'historique : c'est ce qui permet de reprendre un prospect d'une session
 * précédente et de ne pas le perdre de vue.
 */
async function chargerProspectsWa() {
  const date = $('#selectRunWhatsapp').value;
  try {
    if (date) {
      const rep = await fetch(`/api/resultats/${date}`);
      const { prospects } = await rep.json();
      etatWa.prospects = prospects || [];
    } else {
      const repRuns = await fetch('/api/resultats');
      const { runs } = await repRuns.json();
      const lots = await Promise.all(
        runs.map(async (run) => {
          const rep = await fetch(`/api/resultats/${run.date}`);
          const { prospects } = await rep.json();
          return prospects || [];
        })
      );
      etatWa.prospects = lots.flat();
    }
  } catch {
    etatWa.prospects = [];
  }
  rendreTableauWa();
}

async function chargerVerificationsWa() {
  try {
    const rep = await fetch('/api/whatsapp');
    const { verifications } = await rep.json();
    etatWa.verifications = verifications || {};
  } catch {
    etatWa.verifications = {};
  }
}

async function chargerContactsWa() {
  try {
    const rep = await fetch('/api/contacts');
    const { contacts } = await rep.json();
    etatWa.contacts = contacts || {};
  } catch {
    etatWa.contacts = {};
  }
}

/* ------------------------------------------------------------------ */
/* Message                                                             */
/* ------------------------------------------------------------------ */

function initialiserMessageWa() {
  const zone = $('#messageWhatsapp');
  zone.value = localStorage.getItem(CLE_MESSAGE_WA) || MESSAGE_WA_DEFAUT;
  zone.addEventListener('input', () => {
    localStorage.setItem(CLE_MESSAGE_WA, zone.value);
    rendreTableauWa();
    // Le tableau « Résultats » envoie le même message : on le redessine.
    if (typeof rendreTableau === 'function' && typeof etat === 'object') {
      rendreTableau(etat.prospects);
    }
  });
}

/**
 * Compose le message d'un commerce.
 *
 * Les jetons optionnels ({note}, {avis}) entraînent la suppression de **toute
 * la ligne** qui les porte quand la donnée manque : « {note} étoiles sur
 * {avis} avis » ne devient jamais « étoiles sur avis ». `app.js` appelle
 * aussi cette fonction, pour que les deux tableaux envoient le même texte.
 *
 * @param {string} modele - Modèle de message.
 * @param {Object} fiche - { nom, categorie, note?, avis?, ville? }.
 * @returns {string} Message prêt à envoyer.
 */
function composerMessageWa(modele, fiche) {
  const optionnels = {
    note: fiche.note ?? '',
    avis: fiche.avis ?? '',
  };

  const lignesGardees = String(modele || '')
    .split('\n')
    .filter((ligne) => {
      // Une ligne est retirée si elle porte un jeton optionnel sans valeur.
      return !Object.entries(optionnels).some(
        ([jeton, valeur]) => ligne.includes(`{${jeton}}`) && (valeur === '' || valeur === null)
      );
    });

  return lignesGardees
    .join('\n')
    .replace(/\{nom\}/g, fiche.nom || '')
    .replace(/\{categorie\}/g, (fiche.categorie || 'commerces').replace(/-/g, ' '))
    .replace(/\{note\}/g, String(optionnels.note).replace('.', ','))
    .replace(/\{avis\}/g, String(optionnels.avis))
    .replace(/\{ville\}/g, fiche.ville || 'Niamey')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/* ------------------------------------------------------------------ */
/* Normalisation des numéros                                           */
/* ------------------------------------------------------------------ */

/**
 * Numéro au format international sans « + », tel qu'attendu par wa.me et tel
 * que le registre de suivi le stocke. Aligné sur src/whatsapp.js.
 * @param {string} telephone - Numéro brut de la fiche.
 * @returns {string} Numéro normalisé, ou "".
 */
function numeroInternational(telephone) {
  let tel = String(telephone || '').replace(/[^\d+]/g, '');
  if (!tel) return '';
  if (tel.startsWith('+')) tel = tel.slice(1);
  else if (tel.startsWith('00')) tel = tel.slice(2);
  if (tel.startsWith('227')) return tel;
  if (/^\d{8}$/.test(tel)) return '227' + tel;
  return tel;
}

/* ------------------------------------------------------------------ */
/* File de travail                                                     */
/* ------------------------------------------------------------------ */

/** Écart en jours entre une date ISO (AAAA-MM-JJ) et aujourd'hui. */
function joursDepuis(dateIso) {
  if (!dateIso) return null;
  const alors = new Date(`${dateIso}T00:00:00`);
  if (Number.isNaN(alors.getTime())) return null;
  const aujourdhui = new Date();
  aujourdhui.setHours(0, 0, 0, 0);
  return Math.floor((aujourdhui - alors) / 86400000);
}

/** @returns {string} Date du jour au format AAAA-MM-JJ. */
function dateDuJour() {
  const d = new Date();
  const mois = String(d.getMonth() + 1).padStart(2, '0');
  const jour = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mois}-${jour}`;
}

/**
 * Score d'intérêt d'une fiche. Un commerce sans site est le cœur de cible :
 * il vend déjà, et rien ne lui appartient en ligne.
 *
 * @param {Object} prospect - Fiche Maps.
 * @returns {number} Score (0 = froid).
 */
function scoreProspect(prospect) {
  let score = 0;
  if (!prospect.site_web) score += 3;

  const note = Number(prospect.note);
  if (Number.isFinite(note) && prospect.note !== '' && prospect.note !== null) {
    if (note >= 4.5) score += 2;
    else if (note >= 4) score += 1;
  }

  const avis = Number(prospect.nb_avis);
  if (Number.isFinite(avis) && prospect.nb_avis !== '' && prospect.nb_avis !== null) {
    if (avis >= 50) score += 2;
    else if (avis >= 10) score += 1;
  }
  return score;
}

/**
 * Construit la file : fiches joignables sur WhatsApp, dédoublonnées par numéro,
 * enrichies du suivi, triées par intérêt.
 *
 * @returns {Array<Object>} File de travail.
 */
function construireFileWa() {
  const vus = new Set();
  const file = [];

  for (const prospect of etatWa.prospects) {
    if (!prospect.telephone) continue;
    const numero = numeroInternational(prospect.telephone);
    if (!numero) continue;

    // Joignable seulement : un numéro non vérifié n'est pas dans la file.
    if (etatWa.verifications[numero]?.wa !== true) continue;
    if (vus.has(numero)) continue;
    vus.add(numero);

    const contact = etatWa.contacts[numero];
    file.push({
      numero,
      nom: contact?.nom || prospect.nom || '',
      categorie: contact?.categorie || prospect.categorie || '',
      note: prospect.note,
      avis: prospect.nb_avis,
      site_web: prospect.site_web || '',
      url_maps: prospect.url_maps || '',
      statut: contact?.statut || 'a-contacter',
      date_contact: contact?.date_contact || '',
      notePerso: contact?.note || '',
      score: scoreProspect(prospect),
    });
  }

  file.sort((a, b) =>
    b.score - a.score
    || (Number(b.note) || 0) - (Number(a.note) || 0)
    || (Number(b.avis) || 0) - (Number(a.avis) || 0)
    || a.nom.localeCompare(b.nom)
  );
  return file;
}

/**
 * Applique les filtres actifs à une file déjà construite.
 * @param {Array<Object>} file - File complète (déjà triée).
 * @returns {Array<Object>} File filtrée.
 */
function fileFiltree(file) {
  const masquer = $('#masquerContactes').checked;
  const relances = $('#relancesSeulement').checked;
  const sansSite = $('#sansSiteSeulement').checked;

  return file.filter((f) => {
    if (sansSite && f.site_web) return false;
    if (relances) {
      // Une relance, c'est un contacté resté sans réponse depuis assez longtemps.
      if (f.statut !== 'contacte') return false;
      const jours = joursDepuis(f.date_contact);
      return jours !== null && jours >= DELAI_RELANCE_JOURS;
    }
    if (masquer && f.statut !== 'a-contacter') return false;
    return true;
  });
}

/* ------------------------------------------------------------------ */
/* Rendu                                                               */
/* ------------------------------------------------------------------ */

function rendreTableauWa() {
  if (!$('#corpsTableauWhatsapp')) return;

  const complet = construireFileWa();
  const liste = fileFiltree(complet);
  const aujourdhui = dateDuJour();

  // Compteurs du jour, calculés sur le registre entier (pas sur la vue filtrée).
  const envoyesAujourdhui = Object.values(etatWa.contacts)
    .filter((c) => c.date_contact === aujourdhui).length;
  const joignables = complet.length;
  const sansSite = complet.filter((f) => !f.site_web).length;
  const restants = complet.filter((f) => f.statut === 'a-contacter').length;
  const clients = complet.filter((f) => f.statut === 'client').length;

  const quota = Number.parseInt($('#quotaJour').value, 10) || 25;
  afficherStatsWa({ joignables, sansSite, restants, clients, envoyesAujourdhui, quota, affichees: liste.length });

  const corps = $('#corpsTableauWhatsapp');
  corps.innerHTML = '';
  if (!liste.length) {
    corps.innerHTML = '<tr><td colspan="10" class="rien">Aucun prospect à afficher avec ces filtres.</td></tr>';
    return;
  }

  for (const fiche of liste) {
    corps.appendChild(construireLigneWa(fiche));
  }
}

/**
 * Construit une ligne du tableau.
 * @param {Object} fiche - Entrée de la file.
 * @returns {HTMLTableRowElement}
 */
function construireLigneWa(fiche) {
  const tr = document.createElement('tr');
  if (fiche.statut !== 'a-contacter') tr.classList.add('ligne-contactee');

  const niveau = fiche.score >= 4 ? 'chaud' : fiche.score >= 2 ? 'tiede' : 'froid';
  const libelleNiveau = niveau === 'chaud' ? 'Chaud' : niveau === 'tiede' ? 'Tiède' : 'Froid';

  const note = fiche.note !== '' && fiche.note !== null && fiche.note !== undefined
    ? String(fiche.note) : '<span class="vide-cellule">—</span>';
  const avis = fiche.avis !== '' && fiche.avis !== null && fiche.avis !== undefined
    ? String(fiche.avis) : '<span class="vide-cellule">—</span>';
  const site = fiche.site_web
    ? `<a class="maps" href="${escWa(fiche.site_web)}" target="_blank" rel="noopener">Site</a>`
    : '<span class="vide-cellule">Aucun</span>';
  const maps = fiche.url_maps
    ? ` <a class="maps" href="${escWa(fiche.url_maps)}" target="_blank" rel="noopener">Maps</a>`
    : '';

  tr.innerHTML = `
    <td><span class="badge ${niveau}">${libelleNiveau}</span></td>
    <td class="nom">${escWa(fiche.nom)}</td>
    <td>${escWa(fiche.categorie)}</td>
    <td>${note}</td>
    <td>${avis}</td>
    <td>${site}${maps}</td>
    <td>
      <select class="statut-select" data-champ="statut">
        ${Object.entries(NOM_STATUT_WA).map(([valeur, libelle]) =>
          `<option value="${valeur}"${valeur === fiche.statut ? ' selected' : ''}>${libelle}</option>`
        ).join('')}
      </select>
    </td>
    <td><a class="btn-wa" href="${escWa(lienWa(fiche))}" target="_blank" rel="noopener"
           data-action="envoyer">WhatsApp</a></td>
    <td><input class="note-ligne" data-champ="note" value="${escWa(fiche.notePerso)}" placeholder="—" /></td>
    <td><button type="button" class="btn-mini" data-action="reinit" title="Remettre « jamais contacté »">↺</button></td>
  `;

  // Le lien ouvre wa.me dans un nouvel onglet : on marque « contacté » au clic,
  // pas au chargement, pour ne pas fausser le suivi.
  tr.querySelector('[data-action="envoyer"]').addEventListener('click', () => marquerContacte(fiche));

  for (const champ of tr.querySelectorAll('[data-champ]')) {
    champ.addEventListener('change', () => enregistrerContact(fiche.numero, { [champ.dataset.champ]: champ.value }, fiche));
  }
  tr.querySelector('[data-action="reinit"]').addEventListener('click', () => reinitialiserContact(fiche));

  return tr;
}

/** Lien wa.me avec message pré-rempli — un vrai clic, WhatsApp accepte le texte. */
function lienWa(fiche) {
  const message = composerMessageWa(
    localStorage.getItem(CLE_MESSAGE_WA) || MESSAGE_WA_DEFAUT,
    fiche
  );
  return `https://wa.me/${fiche.numero}?text=${encodeURIComponent(message)}`;
}

function afficherStatsWa({ joignables, sansSite, restants, clients, envoyesAujourdhui, quota, affichees }) {
  $('#statsWhatsapp').innerHTML = `
    <div class="stat-mini">Joignables <b>${joignables}</b></div>
    <div class="stat-mini">Sans site <b>${sansSite}</b></div>
    <div class="stat-mini">Restants <b>${restants}</b></div>
    <div class="stat-mini">Clients <b>${clients}</b></div>
    <div class="stat-mini">Aujourd'hui <b>${envoyesAujourdhui} / ${quota}</b></div>
    <div class="stat-mini">Affichés <b>${affichees}</b></div>
  `;

  // Garde-fou : WhatsApp restreint les numéros qui ouvrent trop de
  // conversations avec des inconnus le même jour.
  const alerte = $('#alerteQuota');
  if (envoyesAujourdhui >= quota) {
    alerte.className = 'alerte jaune';
    alerte.innerHTML =
      `<b>Quota du jour atteint (${envoyesAujourdhui}).</b> Tu peux continuer, mais ` +
      `WhatsApp restreint les numéros qui ouvrent trop de conversations avec des ` +
      `inconnus en peu de temps. Reprends demain, ou augmente le quota en connaissance de cause.`;
  } else {
    const reste = quota - envoyesAujourdhui;
    alerte.className = 'alerte verte';
    alerte.innerHTML = `<b>${reste}</b> envoi(s) avant le quota du jour. ` +
      `Les messages partent un par un, depuis ton WhatsApp — étale-les dans la journée.`;
  }
}

/* ------------------------------------------------------------------ */
/* Écriture du suivi                                                   */
/* ------------------------------------------------------------------ */

async function marquerContacte(fiche) {
  if (fiche.statut === 'a-contacter') {
    await enregistrerContact(fiche.numero, { statut: 'contacte' }, fiche);
  }
}

/**
 * Enregistre le suivi d'un numéro et rafraîchit la vue.
 * @param {string} numero - Numéro international.
 * @param {Object} champs - Champs modifiés.
 * @param {Object} [fiche] - Entrée de la file (pour transmettre nom/catégorie).
 */
async function enregistrerContact(numero, champs, fiche) {
  const corps = {
    numero,
    nom: fiche?.nom,
    categorie: fiche?.categorie,
    ...champs,
  };
  const rep = await fetch('/api/contacts', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corps),
  });
  if (!rep.ok) {
    afficherToastWa('Suivi non enregistré.');
    return;
  }
  const donnees = await rep.json();
  etatWa.contacts = donnees.contacts || etatWa.contacts;
  rendreTableauWa();
}

async function reinitialiserContact(fiche) {
  const nom = fiche.nom || fiche.numero;
  if (!confirm(`Remettre « ${nom} » comme jamais contacté ?`)) return;
  const rep = await fetch(`/api/contacts?numero=${encodeURIComponent(fiche.numero)}`, { method: 'DELETE' });
  if (!rep.ok) {
    afficherToastWa('Remise à zéro impossible.');
    return;
  }
  const donnees = await rep.json();
  etatWa.contacts = donnees.contacts || {};
  rendreTableauWa();
}

/* ------------------------------------------------------------------ */
/* Utilitaires                                                         */
/* ------------------------------------------------------------------ */

/** Échappe les caractères HTML pour un rendu sûr (données externes). */
function escWa(valeur) {
  return String(valeur ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Notification éphémère en bas d'écran (partagée avec le panneau social). */
let minuterieToastWa = null;
function afficherToastWa(message) {
  const toast = document.querySelector('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove('cache');
  clearTimeout(minuterieToastWa);
  minuterieToastWa = setTimeout(() => toast.classList.add('cache'), 4000);
}

/* ------------------------------------------------------------------ */
/* Générateur de lien rapide                                           */
/* ------------------------------------------------------------------ */

/**
 * Champ « coller un numéro → obtenir un lien wa.me ».
 *
 * Utile pour les numéros qui ne viennent pas du scraper : une carte de visite,
 * un contact transmis, une fiche trouvée à la main. Le lien reprend le message
 * en cours d'édition, donc il reste cohérent avec le reste de la prospection.
 */
function initialiserGenerateurLien() {
  const champNumero = document.getElementById('numeroLibre');
  const champNom = document.getElementById('nomLibre');
  const zone = document.getElementById('lienGenere');
  const champLien = document.getElementById('champLien');
  const btnOuvrir = document.getElementById('btnOuvrirLien');
  const btnCopier = document.getElementById('btnCopierLien');
  if (!champNumero || !zone) return;

  /** Reconstruit le lien à partir des champs saisis. */
  function mettreAJour() {
    const numero = numeroInternational(champNumero.value);

    // Un numéro trop court n'est pas encore exploitable : on masque le résultat
    // plutôt que d'afficher un lien cassé.
    if (numero.length < 8) {
      zone.classList.add('cache');
      return;
    }

    // Le message en cours d'édition prime sur la version enregistrée.
    const zoneMessage = document.getElementById('messageWhatsapp');
    const modele =
      (zoneMessage && zoneMessage.value) ||
      localStorage.getItem(CLE_MESSAGE_WA) ||
      MESSAGE_WA_DEFAUT;

    const message = composerMessageWa(modele, {
      nom: champNom ? champNom.value.trim() : '',
      categorie: '',
      ville: 'Niamey',
    })
      // Sans nom saisi, le jeton laisse une double espace : on la nettoie.
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/ +([,.!?])/g, '$1');

    const lien = `https://wa.me/${numero}?text=${encodeURIComponent(message)}`;
    champLien.value = lien;
    btnOuvrir.href = lien;
    zone.classList.remove('cache');
  }

  champNumero.addEventListener('input', mettreAJour);
  if (champNom) champNom.addEventListener('input', mettreAJour);

  // Le lien suit aussi les modifications du message principal.
  const zoneMessage = document.getElementById('messageWhatsapp');
  if (zoneMessage) zoneMessage.addEventListener('input', mettreAJour);

  btnCopier.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(champLien.value);
      afficherToastWa('Lien copié.');
    } catch {
      // Le presse-papiers peut être refusé : on laisse au moins le texte
      // sélectionnable plutôt que d'échouer en silence.
      champLien.select();
      afficherToastWa('Copie automatique refusée — le lien est sélectionné.');
    }
  });
}
