/**
 * app.js — interactions de la page Librairie Papeterie KIM.
 *
 * La page reste utilisable sans JavaScript : les liens WhatsApp et téléphone
 * sont de vrais liens, et la liste scolaire a un bouton de repli. Ce script
 * ajoute deux choses impossibles à faire en HTML seul :
 *   - le statut « ouvert / fermé » calculé en direct depuis les horaires ;
 *   - la liste scolaire qui compose le message WhatsApp au fur et à mesure
 *     que le client coche ses articles.
 */

/** Numéro WhatsApp de la librairie (format international, sans « + »). */
const NUMERO_WHATSAPP = '22796988130';

/**
 * Horaires d'ouverture, en minutes depuis minuit.
 * Le magasin est ouvert du lundi au samedi, de 8h30 à 23h30. Dimanche fermé.
 */
const HORAIRES = {
  ouverture: 8 * 60 + 30,   // 8h30
  fermeture: 23 * 60 + 30,  // 23h30
  joursFermes: [0],         // 0 = dimanche
};

const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

/* ------------------------------------------------------------------ */
/* Statut d'ouverture                                                  */
/* ------------------------------------------------------------------ */

/**
 * Renvoie l'heure courante telle qu'elle est vécue à Niamey, pour que le
 * statut reste juste même si le visiteur consulte la page depuis l'étranger.
 * @returns {{jour: number, minutes: number}} Jour de la semaine (0 = dimanche)
 *   et minutes écoulées depuis minuit.
 */
function heureALaBoutique() {
  const maintenant = new Date();

  // Le fuseau est fixé explicitement : un visiteur depuis la France doit voir
  // le même statut que le client devant la boutique.
  const parties = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Africa/Niamey',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(maintenant);

  const lire = (type) => parties.find((p) => p.type === type)?.value || '';
  const jourCourt = lire('weekday');               // "Mon", "Sun"…
  const jour = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(jourCourt);
  const minutes = Number(lire('hour')) * 60 + Number(lire('minute'));

  return { jour: jour === -1 ? maintenant.getDay() : jour, minutes };
}

/** Formate des minutes depuis minuit en « 23h30 ». */
function formaterHeure(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h${m.toString().padStart(2, '0')}`;
}

/** Met à jour la barre de statut selon l'heure qu'il est à Niamey. */
function majStatutOuverture() {
  const barre = document.getElementById('statutBarre');
  const texte = document.getElementById('statutTexte');
  if (!barre || !texte) return;

  const { jour, minutes } = heureALaBoutique();
  const fermeAujourdhui = HORAIRES.joursFermes.includes(jour);
  const dansLesHeures =
    minutes >= HORAIRES.ouverture && minutes < HORAIRES.fermeture;

  if (!fermeAujourdhui && dansLesHeures) {
    barre.classList.add('ouvert');
    barre.classList.remove('ferme');
    texte.textContent = `Ouvert · ferme à ${formaterHeure(HORAIRES.fermeture)}`;
    return;
  }

  // Fermé : on annonce quand ça rouvre, c'est l'information utile.
  barre.classList.add('ferme');
  barre.classList.remove('ouvert');

  if (!fermeAujourdhui && minutes < HORAIRES.ouverture) {
    texte.textContent = `Fermé · ouvre aujourd'hui à ${formaterHeure(HORAIRES.ouverture)}`;
  } else {
    const joursRestants = (8 - jour) % 7 || 1; // prochain jour ouvré
    const prochainJour = jour === 6 ? 'lundi' : JOURS[(jour + 1) % 7];
    texte.textContent =
      joursRestants === 1
        ? `Fermé · ouvre demain (${prochainJour}) à ${formaterHeure(HORAIRES.ouverture)}`
        : `Fermé · ouvre ${prochainJour} à ${formaterHeure(HORAIRES.ouverture)}`;
  }
}

/* ------------------------------------------------------------------ */
/* Liste scolaire interactive                                          */
/* ------------------------------------------------------------------ */

/** Construit le message WhatsApp à partir des articles cochés. */
function composerMessageListe(articles) {
  if (articles.length === 0) {
    return "Bonjour, je voudrais préparer une liste scolaire. Voici ce qu'il me faut : ";
  }
  const lignes = articles.map((a) => `- ${a}`).join('\n');
  return `Bonjour, je voudrais commander ces fournitures :\n${lignes}\n\nEst-ce que vous avez tout en stock ?`;
}

/** Met à jour le récapitulatif et le lien WhatsApp du bouton d'envoi. */
function majListe() {
  const cases = Array.from(document.querySelectorAll('.case-item input'));
  const articles = cases.filter((c) => c.checked).map((c) => c.value);

  const recap = document.getElementById('recap');
  const bouton = document.getElementById('btnEnvoyerListe');
  if (!recap || !bouton) return;

  if (articles.length === 0) {
    recap.textContent = 'Aucun article sélectionné';
    recap.classList.remove('actif');
  } else {
    recap.textContent = `${articles.length} article${articles.length > 1 ? 's' : ''} sélectionné${articles.length > 1 ? 's' : ''}`;
    recap.classList.add('actif');
  }

  const message = composerMessageListe(articles);
  bouton.href = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(message)}`;
}

/* ------------------------------------------------------------------ */
/* Initialisation                                                      */
/* ------------------------------------------------------------------ */

document.addEventListener('DOMContentLoaded', () => {
  // Statut d'ouverture : on le rafraîchit chaque minute pour qu'il reste juste
  // si la page reste ouverte longtemps.
  majStatutOuverture();
  setInterval(majStatutOuverture, 60000);

  // Liste scolaire.
  document.querySelectorAll('.case-item input').forEach((c) => {
    c.addEventListener('change', majListe);
  });
  majListe();

  // Sur mobile, le bouton flottant recouvre le bloc de rappel final :
  // on le masque quand ce bloc est visible.
  const rappel = document.querySelector('.rappel');
  const flottant = document.querySelector('.flottant');
  if (rappel && flottant && 'IntersectionObserver' in window) {
    new IntersectionObserver(
      ([entree]) => {
        const cache = entree.isIntersecting;
        flottant.style.opacity = cache ? '0' : '1';
        flottant.style.pointerEvents = cache ? 'none' : 'auto';
      },
      { threshold: 0.3 }
    ).observe(rappel);
  }
});
