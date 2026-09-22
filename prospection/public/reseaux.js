/**
 * reseaux.js — prospection Facebook / Instagram / TikTok.
 *
 * Ces trois plateformes n'exposent aucune API publique pour lister des
 * commerces et n'acceptent pas de texte pré-rempli dans leurs liens de
 * messagerie. Le module fait donc les deux choses qu'elles permettent :
 *   - il tient la liste des profils repérés (import en lot, reprise des
 *     commerces sans site issus de Google Maps) ;
 *   - son bouton « Message » copie le texte personnalisé dans le
 *     presse-papiers **et** ouvre la conversation — il ne reste qu'à coller.
 *
 * Aucun framework : JavaScript navigateur pur, comme app.js.
 */

const etatSocial = {
  prospects: [],
  amorces: [],
};

/** Libellés lisibles des plateformes et des statuts. */
const NOM_PLATEFORME = { facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok' };
const NOM_STATUT = {
  'a-contacter': 'À contacter',
  contacte: 'Contacté',
  repondu: 'A répondu',
  client: 'Client',
  refus: 'Refusé',
};

/**
 * Messages par défaut. Les jetons disponibles : {nom}, {handle},
 * {categorie}, {ville}.
 */
const MESSAGES_DEFAUT = {
  facebook:
    'Bonjour {nom} 👋\n\n' +
    "Je suis tombé sur votre page en cherchant des {categorie} à {ville}, " +
    "et ce que vous faites m'a accroché.\n\n" +
    "Je suis de JustMaley — on aide les commerces de {ville} à mieux se faire " +
    'connaître en ligne : site, réseaux, visibilité sur Google.\n\n' +
    'Est-ce que je peux vous en dire 2 mots ? Si ça ne vous intéresse pas, ' +
    'dites-le moi simplement, je ne vous relancerai pas.\n\n' +
    'Bonne journée',
  instagram:
    'Salut {nom} 👋\n\n' +
    "Votre page m'a tapé dans l'œil en explorant les {categorie} de {ville}.\n\n" +
    'Je suis de JustMaley — on aide les commerces locaux à gagner en ' +
    'visibilité en ligne (site, Instagram, Google).\n\n' +
    'Je peux vous montrer en 2 minutes ce qu\'on ferait pour vous ? ' +
    "Si ça ne vous parle pas, aucun souci, dites-le moi.",
  tiktok:
    'Salut {nom} 👋\n\n' +
    'Vos vidéos envoient du lourd !\n\n' +
    'On aide les commerces de {ville} à transformer leurs vues TikTok en ' +
    'vrais clients : site, commande en ligne, fiche Google.\n\n' +
    'Deux minutes pour en parler ? Sinon dites-le, je ne relance pas.',
};

const CLE_MESSAGE_SOCIAL = 'prospection.messageSocial.v1';

/* ------------------------------------------------------------------ */
/* Initialisation                                                      */
/* ------------------------------------------------------------------ */

document.addEventListener('DOMContentLoaded', async () => {
  relierEvenementsSocial();
  initialiserMessagesSocial();
  installerCollecteur();
  await chargerAmorces();
  await chargerRunsSocial();
  await chargerProspectsSocial();
});

function relierEvenementsSocial() {
  $('#btnImporter').addEventListener('click', importerProfils);
  $('#btnImporterMaps').addEventListener('click', reprendreSessionMaps);
  $('#rechercheAmorces').addEventListener('input', filtrerAmorces);
  $('#rechercheSocial').addEventListener('input', rendreTableauSocial);
  $('#filtrePlateforme').addEventListener('change', rendreTableauSocial);
  $('#filtreStatut').addEventListener('change', rendreTableauSocial);
  $('#btnExportSocialCsv').addEventListener('click', () => window.open('/api/reseaux/export?type=csv', '_blank'));
  $('#btnExportSocialJson').addEventListener('click', () => window.open('/api/reseaux/export?type=json', '_blank'));
  for (const plateforme of Object.keys(MESSAGES_DEFAUT)) {
    $(`#message${capitaliser(plateforme)}`)?.addEventListener('input', (e) => {
      const modeles = messagesSocial();
      modeles[plateforme] = e.target.value;
      localStorage.setItem(CLE_MESSAGE_SOCIAL, JSON.stringify(modeles));
      rendreTableauSocial(); // les liens recopiés suivent le nouveau texte
    });
  }
}

/* ------------------------------------------------------------------ */
/* Messages                                                            */
/* ------------------------------------------------------------------ */

/**
 * Modèles de message par plateforme (localStorage, repli sur les défauts).
 * @returns {{facebook: string, instagram: string, tiktok: string}}
 */
function messagesSocial() {
  try {
    const brut = JSON.parse(localStorage.getItem(CLE_MESSAGE_SOCIAL) || '{}');
    return { ...MESSAGES_DEFAUT, ...brut };
  } catch {
    return { ...MESSAGES_DEFAUT };
  }
}

/** Pré-remplit les zones de texte avec les modèles enregistrés. */
function initialiserMessagesSocial() {
  const modeles = messagesSocial();
  for (const [plateforme, texte] of Object.entries(modeles)) {
    const zone = $(`#message${capitaliser(plateforme)}`);
    if (zone) zone.value = texte;
  }
}

/**
 * Remplace les jetons du modèle par les valeurs du prospect.
 * @param {string} modele - Modèle de message.
 * @param {Object} prospect - Fiche prospect social.
 * @returns {string}
 */
function rendreMessage(modele, prospect) {
  return String(modele || '')
    .replace(/\{nom\}/g, prospect.nom || prospect.handle || '')
    .replace(/\{handle\}/g, prospect.handle || '')
    .replace(/\{categorie\}/g, (prospect.categorie || 'commerces').replace(/-/g, ' '))
    .replace(/\{ville\}/g, prospect.ville || 'Niamey');
}

/* ------------------------------------------------------------------ */
/* Où chercher (amorces)                                               */
/* ------------------------------------------------------------------ */

async function chargerAmorces() {
  const conteneur = $('#amorces');
  try {
    const rep = await fetch('/api/reseaux/amorces');
    const { amorces } = await rep.json();
    etatSocial.amorces = amorces || [];
    rendreAmorces(etatSocial.amorces);
  } catch {
    conteneur.innerHTML = '<p class="aide err">Impossible de charger les recherches.</p>';
  }
}

/** @param {Array<Object>} amorces - Amorces à afficher. */
function rendreAmorces(amorces) {
  const conteneur = $('#amorces');
  conteneur.innerHTML = '';
  if (!amorces.length) {
    conteneur.innerHTML = '<p class="aide">Aucune catégorie ne correspond.</p>';
    return;
  }
  for (const a of amorces) {
    const bloc = document.createElement('div');
    bloc.className = 'amorce';
    bloc.innerHTML = `
      <h4>${esc(a.motCle)}</h4>
      <div class="liens">
        <a class="fb" href="${esc(a.facebook)}" target="_blank" rel="noopener">Facebook</a>
        <a class="ig" href="${esc(a.instagram)}" target="_blank" rel="noopener">Instagram</a>
        <a class="tt" href="${esc(a.tiktok)}" target="_blank" rel="noopener">TikTok</a>
      </div>
    `;
    conteneur.appendChild(bloc);
  }
}

function filtrerAmorces() {
  const terme = $('#rechercheAmorces').value.trim().toLowerCase();
  const filtrees = etatSocial.amorces.filter((a) =>
    a.categorie.toLowerCase().includes(terme) || a.motCle.toLowerCase().includes(terme)
  );
  rendreAmorces(filtrees);
}

/* ------------------------------------------------------------------ */
/* Import                                                              */
/* ------------------------------------------------------------------ */

async function importerProfils() {
  const zone = $('#importReseaux');
  const texte = zone.value.trim();
  if (!texte) {
    afficherResultat('#resultatImport', '<span class="warn">Colle au moins un profil.</span>');
    return;
  }

  const rep = await fetch('/api/reseaux', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      texte,
      plateforme: $('#importPlateforme').value,
      categorie: $('#importCategorie').value,
      ville: $('#importVille').value,
      source: $('#importSource').value,
    }),
  });
  const donnees = await rep.json();
  if (!rep.ok) {
    afficherResultat('#resultatImport', `<span class="err">${esc(donnees.erreur || 'Échec de l\'import.')}</span>`);
    return;
  }

  etatSocial.prospects = donnees.prospects || [];
  zone.value = '';
  rendreTableauSocial();

  const morceaux = [`<span class="ok">${donnees.ajoutes.length} profil(s) ajouté(s).</span>`];
  if (donnees.doublons) morceaux.push(`<span class="warn">${donnees.doublons} déjà présent(s).</span>`);
  if (donnees.rejetes?.length) {
    morceaux.push(
      `<span class="warn">${donnees.rejetes.length} ligne(s) ignorée(s) :</span>` +
      `<ul>${donnees.rejetes.slice(0, 8).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`
    );
  }
  afficherResultat('#resultatImport', morceaux.join(' '));
}

/* ------------------------------------------------------------------ */
/* Reprise d'une session Google Maps                                   */
/* ------------------------------------------------------------------ */

async function chargerRunsSocial() {
  const select = $('#selectRunSocial');
  try {
    const rep = await fetch('/api/resultats');
    const { runs } = await rep.json();
    select.innerHTML = '<option value="">— Choisir une session —</option>';
    for (const run of runs) {
      const option = document.createElement('option');
      option.value = run.date;
      option.textContent = `${run.date} (${run.nbFiches} fiche(s))`;
      select.appendChild(option);
    }
    if (runs.length) select.value = runs[0].date;
  } catch {
    select.innerHTML = '<option value="">Aucune session</option>';
  }
}

async function reprendreSessionMaps() {
  const date = $('#selectRunSocial').value;
  if (!date) {
    afficherResultat('#resultatMapsSocial', '<span class="warn">Choisis une session.</span>');
    return;
  }
  afficherResultat('#resultatMapsSocial', 'Analyse de la session…');
  const rep = await fetch('/api/reseaux/importer-maps', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ date }),
  });
  const donnees = await rep.json();
  if (!rep.ok) {
    afficherResultat('#resultatMapsSocial', `<span class="err">${esc(donnees.erreur || 'Échec.')}</span>`);
    return;
  }

  etatSocial.prospects = donnees.prospects || [];
  rendreTableauSocial();

  afficherResultat(
    '#resultatMapsSocial',
    `<span class="ok">${donnees.ajoutes.length} page(s) sociale(s) ajoutée(s)</span> ` +
    `(leur « site web » était une page Facebook/Instagram/TikTok) · ` +
    `<span class="warn">${donnees.doublons} déjà présente(s)</span> · ` +
    `${donnees.totalAChercher} commerce(s) sans site à retrouver ci-dessous.`
  );
  rendrePistes(donnees.aChercher || []);
}

/** Affiche les commerces sans site, à retrouver sur les réseaux. */
function rendrePistes(pistes) {
  const conteneur = $('#aChercher');
  conteneur.innerHTML = '';
  if (!pistes.length) return;

  const titre = document.createElement('p');
  titre.className = 'aide';
  titre.textContent = 'À retrouver : ouvre la recherche, puis colle le lien du profil trouvé.';
  conteneur.appendChild(titre);

  for (const piste of pistes.slice(0, 60)) {
    const ligne = document.createElement('div');
    ligne.className = 'piste';
    ligne.innerHTML = `
      <span class="piste-nom">${esc(piste.nom)}</span>
      <span class="piste-cat">${esc(piste.categorie || '')}</span>
      <a class="btn-mini" href="${esc(piste.recherche)}" target="_blank" rel="noopener">Chercher</a>
      <input type="text" placeholder="Coller le lien du profil…" spellcheck="false" />
      <button type="button" class="btn-mini msg">Ajouter</button>
    `;
    const champ = ligne.querySelector('input');
    const bouton = ligne.querySelector('button');
    bouton.addEventListener('click', async () => {
      if (!champ.value.trim()) return;
      const rep = await fetch('/api/reseaux', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          texte: champ.value,
          nom: piste.nom,
          categorie: piste.categorie,
          ville: 'Niamey',
          source: 'Maps — piste retrouvée',
        }),
      });
      const donnees = await rep.json();
      if (!rep.ok || !donnees.ajoutes?.length) {
        afficherToast('Lien non reconnu — réessaie avec l\'URL complète.');
        return;
      }
      etatSocial.prospects = donnees.prospects || [];
      rendreTableauSocial();
      ligne.remove();
      afficherToast(`${piste.nom} ajouté.`);
    });
    conteneur.appendChild(ligne);
  }
}

/* ------------------------------------------------------------------ */
/* Tableau des prospects                                               */
/* ------------------------------------------------------------------ */

async function chargerProspectsSocial() {
  try {
    const rep = await fetch('/api/reseaux');
    const { prospects } = await rep.json();
    etatSocial.prospects = prospects || [];
  } catch {
    etatSocial.prospects = [];
  }
  rendreTableauSocial();
}

/** Applique les filtres actifs puis redessine le tableau. */
function rendreTableauSocial() {
  const plateforme = $('#filtrePlateforme').value;
  const statut = $('#filtreStatut').value;
  const terme = $('#rechercheSocial').value.trim().toLowerCase();

  let liste = etatSocial.prospects;
  if (plateforme) liste = liste.filter((p) => p.plateforme === plateforme);
  if (statut) liste = liste.filter((p) => p.statut === statut);
  if (terme) {
    liste = liste.filter((p) =>
      [p.nom, p.handle, p.categorie, p.telephone, p.note]
        .filter(Boolean)
        .some((champ) => String(champ).toLowerCase().includes(terme))
    );
  }

  afficherStatsSocial(liste.length);
  const corps = $('#corpsTableauSocial');
  corps.innerHTML = '';

  if (!liste.length) {
    corps.innerHTML = '<tr><td colspan="9" class="rien">Aucun profil.</td></tr>';
    return;
  }

  for (const p of liste) {
    const tr = document.createElement('tr');
    const nom = p.nom || p.handle;
    const telephone = p.telephone
      ? `<a href="tel:${esc(p.telephone)}">${esc(p.telephone)}</a>`
      : '<span class="vide-cellule">—</span>';
    // WhatsApp est la seule plateforme qui accepte un texte pré-rempli :
    // quand le téléphone est connu, c'est un vrai 1 clic.
    const whatsapp = p.telephone
      ? `<a class="btn-mini" href="${esc(lienWhatsappSocial(p))}" target="_blank" rel="noopener">WhatsApp</a>`
      : '';

    tr.innerHTML = `
      <td class="nom"><input class="note-ligne" data-champ="nom" value="${esc(p.nom)}" placeholder="${esc(p.handle)}" /></td>
      <td><span class="badge ${esc(p.plateforme)}">${esc(NOM_PLATEFORME[p.plateforme] || p.plateforme)}</span></td>
      <td><a href="${esc(p.url)}" target="_blank" rel="noopener">@${esc(p.handle)}</a></td>
      <td>${esc(p.categorie || '—')}</td>
      <td>
        <select class="statut-select" data-champ="statut">
          ${Object.entries(NOM_STATUT).map(([valeur, libelle]) =>
            `<option value="${valeur}"${valeur === p.statut ? ' selected' : ''}>${libelle}</option>`
          ).join('')}
        </select>
      </td>
      <td>${telephone}</td>
      <td><input class="note-ligne" data-champ="note" value="${esc(p.note)}" placeholder="—" /></td>
      <td>
        <div class="actions-ligne">
          <button type="button" class="btn-mini msg" data-action="message">Message</button>
          ${whatsapp}
        </div>
      </td>
      <td><button type="button" class="btn-mini" data-action="supprimer" title="Retirer de la liste">✕</button></td>
    `;

    // Édition en ligne : on n'envoie que le champ modifié.
    for (const champ of tr.querySelectorAll('[data-champ]')) {
      champ.addEventListener('change', () => enregistrerChamp(p.id, champ.dataset.champ, champ.value));
    }
    tr.querySelector('[data-action="message"]').addEventListener('click', () => contacter(p));
    tr.querySelector('[data-action="supprimer"]').addEventListener('click', () => supprimerProspect(p));
    corps.appendChild(tr);
  }
}

/** Statistiques du registre social, sur la liste filtrée. */
function afficherStatsSocial(affichees) {
  const total = etatSocial.prospects.length;
  const contacts = etatSocial.prospects.filter((p) => p.statut !== 'a-contacter').length;
  const clients = etatSocial.prospects.filter((p) => p.statut === 'client').length;
  const filtre = affichees === total
    ? `${total} profil(s)`
    : `<b>${affichees}</b> affiché(s) sur ${total}`;
  $('#statsSocial').innerHTML = `
    <div class="stat-mini">Profils <b>${total}</b></div>
    <div class="stat-mini">Contactés <b>${contacts}</b></div>
    <div class="stat-mini">Clients <b>${clients}</b></div>
    <div class="stat-mini" id="compteurFiltreSocial">${filtre}</div>
  `;
}

/* ------------------------------------------------------------------ */
/* Contact en un clic                                                  */
/* ------------------------------------------------------------------ */

/**
 * Ouvre la conversation et copie le message personnalisé.
 *
 * Aucune des trois plateformes n'accepte de texte dans l'URL du message privé :
 * on copie donc le texte pour qu'il n'y ait plus qu'à coller. WhatsApp, quand
 * le numéro est connu, accepte le texte et se contente d'un vrai clic.
 *
 * @param {Object} prospect - Fiche prospect social.
 */
async function contacter(prospect) {
  const modele = messagesSocial()[prospect.plateforme] || '';
  const message = rendreMessage(modele, prospect);

  // Ouvrir d'abord : un window.open hors gestionnaire de clic est bloqué.
  window.open(prospect.dm || prospect.url, '_blank', 'noopener');
  await copier(message);

  if (prospect.statut === 'a-contacter') {
    await enregistrerChamp(prospect.id, 'statut', 'contacte', false);
    rendreTableauSocial();
  }
  afficherToast(`Message copié — collez-le avec Ctrl+V (${NOM_PLATEFORME[prospect.plateforme]}).`);
}

/**
 * Lien WhatsApp avec texte pré-rempli (1 vrai clic).
 * @param {Object} prospect - Fiche prospect social.
 * @returns {string}
 */
function lienWhatsappSocial(prospect) {
  let tel = String(prospect.telephone || '').replace(/[^\d+]/g, '');
  if (tel.startsWith('+')) tel = tel.slice(1);
  else if (tel.startsWith('00')) tel = tel.slice(2);
  if (!tel.startsWith('227') && /^\d{8}$/.test(tel)) tel = '227' + tel;
  if (!tel) return '';
  const message = rendreMessage(messagesSocial().whatsapp || MESSAGE_WHATSAPP_REPLI, prospect);
  return `https://wa.me/${tel}?text=${encodeURIComponent(message)}`;
}

/**
 * Copie dans le presse-papiers, avec repli pour les contextes non sécurisés.
 * @param {string} texte - Texte à copier.
 * @returns {Promise<void>}
 */
async function copier(texte) {
  try {
    await navigator.clipboard.writeText(texte);
    return;
  } catch {
    const zone = document.createElement('textarea');
    zone.value = texte;
    zone.style.position = 'fixed';
    zone.style.opacity = '0';
    document.body.appendChild(zone);
    zone.select();
    try {
      document.execCommand('copy');
    } finally {
      zone.remove();
    }
  }
}

/** Message WhatsApp par défaut, aligné sur celui de l'onglet Google Maps. */
const MESSAGE_WHATSAPP_REPLI =
  'Bonjour {nom}\n\n' +
  "Je m'intéresse aux commerces de Niamey, et votre {categorie} a retenu mon attention.\n\n" +
  'Je suis de JustMaley, on aide des établissements locaux à mieux se faire connaître ' +
  'en ligne et à attirer plus de clients.\n\n' +
  'Est-ce que je peux vous en dire 2 mots ?';

/**
 * Enregistre un champ modifié et rafraîchit l'état local.
 * @param {string} id - Identifiant du prospect.
 * @param {string} champ - Champ modifié.
 * @param {string} valeur - Nouvelle valeur.
 * @param {boolean} [redessiner=true] - Redessiner le tableau ensuite.
 * @returns {Promise<void>}
 */
async function enregistrerChamp(id, champ, valeur, redessiner = true) {
  const rep = await fetch('/api/reseaux', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, [champ]: valeur }),
  });
  if (!rep.ok) {
    afficherToast('Modification non enregistrée.');
    return;
  }
  const donnees = await rep.json();
  etatSocial.prospects = donnees.prospects || etatSocial.prospects;
  if (redessiner) rendreTableauSocial();
}

async function supprimerProspect(prospect) {
  const nom = prospect.nom || prospect.handle;
  if (!confirm(`Retirer « ${nom} » de la liste ?`)) return;
  const rep = await fetch(`/api/reseaux?id=${encodeURIComponent(prospect.id)}`, { method: 'DELETE' });
  if (!rep.ok) {
    afficherToast('Suppression impossible.');
    return;
  }
  const donnees = await rep.json();
  etatSocial.prospects = donnees.prospects || [];
  rendreTableauSocial();
}

/* ------------------------------------------------------------------ */
/* Collecteur (favori navigateur)                                      */
/* ------------------------------------------------------------------ */

/**
 * Installe le « collecteur » : un favori à glisser dans la barre de liens.
 * Cliqué depuis une page Facebook/Instagram/TikTok ouverte dans le navigateur
 * de l'utilisateur, il copie les profils visibles sur la page — sans aucune
 * requête automatisée de notre côté.
 */
function installerCollecteur() {
  const code = `(function(){
  var ok={'facebook.com':1,'instagram.com':1,'tiktok.com':1};
  var skip={search:1,watch:1,marketplace:1,reel:1,reels:1,photo:1,photos:1,video:1,videos:1,groups:1,hashtag:1,stories:1,story:1,p:1,share:1,sharer:1,login:1,help:1,policies:1,privacy:1,settings:1,ads:1,business:1,developers:1,gaming:1,friends:1,bookmarks:1,notifications:1,messages:1,events:1,about:1,legal:1,careers:1,latest:1,live:1,explore:1,accounts:1,direct:1,tv:1,tag:1,music:1,discover:1,foryou:1};
  var vus={},out=[],liens=document.querySelectorAll('a[href]');
  for(var i=0;i<liens.length;i++){
    var u;try{u=new URL(liens[i].href);}catch(e){continue;}
    var h=u.hostname.replace(/^(www|m|web|mbasic|mobile)\\./,'').toLowerCase();
    if(!ok[h])continue;
    var s=u.pathname.split('/').filter(Boolean);
    if(!s.length)continue;
    if(skip[(s[0]||'').toLowerCase()])continue;
    var url;
    if(s[0]==='profile.php'){
      if(!u.searchParams.get('id'))continue;
      url='https://www.facebook.com/profile.php?id='+u.searchParams.get('id');
    } else if(h==='facebook.com'&&s[0]==='pages'){
      if(!/^\\d+$/.test(s[2]||''))continue;
      url='https://www.facebook.com/'+s[2];
    } else {
      url='https://www.'+h+'/'+s[0];
    }
    if(vus[url])continue;vus[url]=1;
    out.push(url);
  }
  if(!out.length){alert('Aucun profil trouvé sur cette page.\\nOuvre une recherche de pages ou une liste de résultats, puis relance.');return;}
  var txt=out.join('\\n');
  navigator.clipboard.writeText(txt).then(function(){
    alert(out.length+' profil(s) copié(s).\\nColle-les dans la plateforme, section « Réseaux sociaux ».');
  },function(){
    prompt('Copie ce texte (Ctrl/Cmd+C puis Entrée) :',txt);
  });
})();`;

  const lien = $('#lienCollecteur');
  if (lien) lien.setAttribute('href', `javascript:${code.replace(/\s*\n\s*/g, '')}`);
}

/* ------------------------------------------------------------------ */
/* Utilitaires                                                         */
/* ------------------------------------------------------------------ */

/** Échappe les caractères HTML pour un rendu sûr (données externes). */
function esc(valeur) {
  return String(valeur ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** @param {string} mot - Mot à capitaliser. */
function capitaliser(mot) {
  return mot.charAt(0).toUpperCase() + mot.slice(1);
}

/** @param {string} selecteur - Cible. @param {string} html - Contenu. */
function afficherResultat(selecteur, html) {
  const zone = $(selecteur);
  if (zone) zone.innerHTML = html;
}

/** Notification éphémère en bas d'écran. */
let minuterieToast = null;
function afficherToast(message) {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove('cache');
  clearTimeout(minuterieToast);
  minuterieToast = setTimeout(() => toast.classList.add('cache'), 4000);
}
