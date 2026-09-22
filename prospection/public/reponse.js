/**
 * reponse.js — panneau « Assistant de réponse ».
 *
 * Le prospect a répondu : on colle son message, on associe (si possible) la
 * fiche du commerce, et l'assistant propose plusieurs réponses prêtes à
 * envoyer. L'appel au modèle passe par le serveur (`/api/reponse/suggestions`)
 * pour que la clé d'API ne soit jamais exposée au navigateur.
 *
 * Aucun framework : JavaScript navigateur pur, comme app.js.
 */

const etatReponse = {
  prospects: [],  // fiches de la session courante, pour retrouver le commerce
};

/* ------------------------------------------------------------------ */
/* Initialisation                                                      */
/* ------------------------------------------------------------------ */

document.addEventListener('DOMContentLoaded', async () => {
  const zone = document.getElementById('messageProspect');
  if (!zone) return;

  relierEvenementsReponse();
  await chargerProspectsReponse();
});

function relierEvenementsReponse() {
  const btn = document.getElementById('btnProposerReponses');
  const effacer = document.getElementById('btnEffacerReponses');
  if (btn) btn.addEventListener('click', demanderReponses);
  if (effacer) effacer.addEventListener('click', effacerReponses);

  // Ctrl+Entrée (ou Cmd+Entrée) envoie, comme dans la plupart des messageries.
  const zone = document.getElementById('messageProspect');
  zone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      demanderReponses();
    }
  });
}

/**
 * Remplit la liste d'autocomplétion avec les commerces de la session choisie
 * dans le tableau WhatsApp, pour éviter d'avoir à retaper le nom exact.
 */
async function chargerProspectsReponse() {
  const datalist = document.getElementById('listeProspects');
  if (!datalist) return;

  try {
    const repRuns = await fetch('/api/resultats');
    const { runs } = await repRuns.json();
    const lots = await Promise.all(
      runs.map(async (run) => {
        const rep = await fetch(`/api/resultats/${run.date}`);
        const { prospects } = await rep.json();
        return prospects || [];
      })
    );

    // Un même commerce peut apparaître dans plusieurs sessions : on dédoublonne
    // sur le nom pour ne pas proposer dix fois la même entrée.
    const vus = new Set();
    etatReponse.prospects = lots.flat().filter((p) => {
      if (!p.nom || vus.has(p.nom)) return false;
      vus.add(p.nom);
      return true;
    });

    datalist.innerHTML = etatReponse.prospects
      .map((p) => `<option value="${echapperReponse(p.nom)}"></option>`)
      .join('');
  } catch {
    etatReponse.prospects = [];
  }
}

/* ------------------------------------------------------------------ */
/* Demande au modèle                                                   */
/* ------------------------------------------------------------------ */

async function demanderReponses() {
  const message = document.getElementById('messageProspect').value.trim();
  const etat = document.getElementById('etatReponse');
  const bouton = document.getElementById('btnProposerReponses');

  if (!message) {
    etat.textContent = 'Colle d\'abord le message du prospect.';
    return;
  }

  const prospect = retrouverProspect();

  bouton.disabled = true;
  bouton.textContent = 'Réflexion…';
  etat.textContent = 'L\'assistant rédige des réponses…';
  document.getElementById('listeReponses').innerHTML = '';

  try {
    const rep = await fetch('/api/reponse/suggestions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        prospect,
        consigne: document.getElementById('consigneReponse').value.trim() || undefined,
      }),
    });

    const donnees = await rep.json();

    if (!rep.ok) {
      // Le serveur renvoie déjà un message lisible (clé absente, quota, réseau).
      etat.textContent = donnees.erreur || 'La proposition a échoué.';
      return;
    }

    const reponses = donnees.reponses || [];
    if (reponses.length === 0) {
      etat.textContent = 'Le modèle n\'a proposé aucune réponse. Reformule le message ou réessaie.';
      return;
    }

    etat.textContent = `${reponses.length} réponse(s) proposée(s). Relis avant d'envoyer.`;
    afficherReponses(reponses, prospect);
  } catch (err) {
    etat.textContent = `Impossible de contacter le serveur : ${err.message}`;
  } finally {
    bouton.disabled = false;
    bouton.textContent = 'Proposer des réponses';
  }
}

/**
 * Retrouve la fiche complète du commerce saisi dans le champ d'autocomplétion.
 * @returns {Object|undefined} La fiche, ou undefined si le nom est inconnu.
 */
function retrouverProspect() {
  const nom = document.getElementById('prospectReponse').value.trim().toLowerCase();
  if (!nom) return undefined;
  return etatReponse.prospects.find((p) => (p.nom || '').toLowerCase() === nom);
}

/* ------------------------------------------------------------------ */
/* Affichage des propositions                                          */
/* ------------------------------------------------------------------ */

/**
 * Affiche les réponses proposées, chacune avec de quoi la copier et l'ouvrir.
 * @param {Array<{titre: string, texte: string}>} reponses
 * @param {Object|undefined} prospect - Fiche associée, pour le lien WhatsApp.
 */
function afficherReponses(reponses, prospect) {
  const conteneur = document.getElementById('listeReponses');
  conteneur.innerHTML = '';

  reponses.forEach((reponse, index) => {
    const bloc = document.createElement('article');
    bloc.className = 'reponse';

    const entete = document.createElement('div');
    entete.className = 'reponse-entete';

    const titre = document.createElement('strong');
    titre.textContent = reponse.titre;
    entete.appendChild(titre);

    const actions = document.createElement('div');
    actions.className = 'reponse-actions';

    const btnCopier = document.createElement('button');
    btnCopier.type = 'button';
    btnCopier.className = 'btn btn-petit';
    btnCopier.textContent = 'Copier';
    btnCopier.addEventListener('click', () => copierTexte(reponse.texte, btnCopier));
    actions.appendChild(btnCopier);

    // Le lien WhatsApp n'a de sens que si l'on connaît le numéro du commerce.
    const numero = prospect?.telephone ? numeroInternational(prospect.telephone) : '';
    if (numero) {
      const btnOuvrir = document.createElement('a');
      btnOuvrir.className = 'btn btn-petit primaire';
      btnOuvrir.target = '_blank';
      btnOuvrir.rel = 'noopener';
      btnOuvrir.textContent = 'Ouvrir WhatsApp';
      btnOuvrir.href = `https://wa.me/${numero}?text=${encodeURIComponent(reponse.texte)}`;
      actions.appendChild(btnOuvrir);
    }

    entete.appendChild(actions);
    bloc.appendChild(entete);

    const corps = document.createElement('p');
    corps.className = 'reponse-texte';
    corps.textContent = reponse.texte;
    bloc.appendChild(corps);

    // Repère visuel discret : la première proposition est souvent la plus sûre.
    if (index === 0) bloc.classList.add('reponse-principale');

    conteneur.appendChild(bloc);
  });
}

/**
 * Copie un texte, avec repli sur la sélection si le presse-papiers est refusé.
 * @param {string} texte
 * @param {HTMLElement} bouton - Bouton cliqué, pour un retour visuel.
 */
async function copierTexte(texte, bouton) {
  const libelle = bouton.textContent;
  try {
    await navigator.clipboard.writeText(texte);
    bouton.textContent = 'Copié';
  } catch {
    bouton.textContent = 'Copie refusée';
  }
  setTimeout(() => {
    bouton.textContent = libelle;
  }, 1600);
}

/** Vide la zone de résultats sans toucher au message saisi. */
function effacerReponses() {
  document.getElementById('listeReponses').innerHTML = '';
  document.getElementById('etatReponse').textContent = '';
}

/** Échappe une valeur destinée à un attribut HTML. */
function echapperReponse(valeur) {
  return String(valeur)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
