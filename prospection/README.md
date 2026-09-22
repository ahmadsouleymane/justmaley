# gmaps-prospection-niamey

Outil en ligne de commande (Node.js + Playwright) qui extrait des **coordonnées
professionnelles publiques** depuis Google Maps, à Niamey (Niger), à des fins de
prospection B2B légitime : nom, adresse, téléphone, site web, note, horaires,
géolocalisation.

Le scraper est conçu pour être **robuste** : délais aléatoires, reprise sur
incident (`--resume`), écriture en flux (aucune perte en cas de crash),
déduplication, et gestion d'erreurs fiche par fiche.

---

## ⚠️ Conditions d'utilisation

- Les données extraites sont **publiques** (coordonnées professionnelles
  affichées par les commerces eux-mêmes). Ce sont des **données à caractère
  personnel** au sens du RGPD dès qu'elles concernent des personnes physiques :
  utilisez-les de façon licite et loyale, et respectez vos obligations locales
  (base légale, information, droit d'opposition, etc.).
- L'extraction automatisée de Google Maps est **contraire aux conditions
  d'utilisation de Google** et peut conduire au blocage de votre adresse IP ou
  de votre compte. Utilisez cet outil à **vos propres risques**, de manière
  raisonnable (volumes faibles, pauses longues), et pour un usage conforme à la
  loi.
- Ne contournez aucune mesure d'authentification ou de protection d'accès.
  L'outil ne fait que lire des pages publiques.
- **Réseaux sociaux** : contrairement à Google Maps, le module Facebook /
  Instagram / TikTok ne collecte rien automatiquement. Le repérage se fait
  depuis votre navigateur connecté à votre compte, le module ne fait
  qu'organiser ce que vous y copiez. C'est délibéré : automatiser
  l'exploration de ces plateformes expose votre compte à une suspension. Pour
  la même raison, ne collez que des **pages professionnelles publiques** et
  identifiez-vous dans vos messages.

---

## Installation

Prérequis : **Node.js 20+**.

```bash
npm install
npx playwright install chromium
```

> `npx playwright install chromium` télécharge le navigateur Chromium utilisé
> par Playwright. C'est une étape indispensable après `npm install`.

## Configuration

1. **Requêtes à scraper** — `config/requetes.json` contient la liste complète
   (69 catégories, **321 requêtes** au total). Chaque entrée :

   ```json
   { "requete": "restaurant Plateau Niamey", "categorie": "restaurant", "max": 60 }
   ```

   - `requete` : texte de la recherche sur Google Maps.
   - `categorie` : libellé métier (sert de filtre `--requete` et de colonne).
   - `max` : nombre maximum de fiches à extraire pour cette requête.

2. **Couverture maximale** — Google Maps plafonne à ~100–120 résultats par
   recherche. Pour dépasser ce plafond, les catégories à fort volume
   (restaurant, maquis, salon de coiffure…) sont **déclinées par quartier**
   (Plateau, Yantala, Boukoki, Talladjé, Dar Es Salam…). La liste est générée
   par un script éditable :

   ```bash
   npm run gen:requetes   # régénère config/requetes.json
   ```

   Modifiez `scripts/generer-requetes.js` (catégories, quartiers, max) puis
   relancez la commande ci-dessus pour ajuster la couverture.

3. **Options (facultatif)** — copiez `.env.example` en `.env` et ajustez si
   besoin (headless, timeouts, délais, dossier de sortie…).

## Exécution

### Interface web (recommandé)

```bash
npm run web
```

Ouvrez ensuite **http://localhost:3000** dans votre navigateur. Le tableau de
bord permet de :

- sélectionner les catégories à scraper et le nombre max de fiches ;
- **lancer / arrêter** un scraping ;
- suivre la **progression en temps réel** (barre, compteurs, console de logs) ;
- consulter, **filtrer** et **exporter (CSV / JSON)** les résultats des sessions
  précédentes.

> En mode web, le navigateur de scraping est **headless par défaut** (vous
> regardez le tableau de bord). Cochez « Afficher le navigateur » pour lancer
> une fenêtre visible. Le port est modifiable via la variable `PORT`.

### Prospection WhatsApp

Une fois la session scrapée et les numéros vérifiés (`npm run verif:whatsapp`),
le panneau **Prospection WhatsApp** est la vue de travail quotidienne.

1. **Joignables** — seuls les numéros confirmés sur WhatsApp entrent dans la
   file. Sur la session de référence : 426 numéros, **135 joignables**.
2. **Triés par intérêt** — un commerce **sans site**, ou dont le seul site est
   une page sociale, passe en tête : il vend déjà et rien ne lui appartient en
   ligne. La note et le nombre d'avis affinent ensuite le classement
   (`Chaud` / `Tiède` / `Froid`).
3. **Un clic** — le bouton ouvre `wa.me` avec le message déjà écrit. WhatsApp
   est la seule plateforme qui accepte le texte pré-rempli : c'est un vrai
   clic, sans copier-coller. Le passage à « Contacté » est enregistré au moment
   du clic, avec la date.
4. **Suivi** — le statut et une note libre par numéro, en ligne dans le tableau.
   Le registre est indexé **par numéro**, pas par fiche : un commerce contacté
   reste marqué même si une session ultérieure le remonte, et le filtre
   « Masquer les déjà contactés » évite de le relancer deux fois.
5. **File du jour** — un compteur `Aujourd'hui X / quota` avec un quota
   réglable (25 par défaut). WhatsApp restreint les numéros qui ouvrent trop de
   conversations avec des inconnus le même jour : le compteur sert de garde-fou,
   il n'empêche rien. Étalez les envois dans la journée.
6. **Relances** — le filtre « Relances » isole les contacts restés sans
   réponse depuis 7 jours ou plus.

Le suivi vit dans `data/output/whatsapp_contacts.json`, exportable en CSV.

> **L'envoi reste manuel, et c'est volontaire.** Automatiser l'envoi de
> messages WhatsApp (WhatsApp Web piloté, API non officielle) fait restreindre
> le numéro en quelques dizaines de messages. Le numéro est l'outil de travail :
> la plateforme prépare et enregistre, l'humain envoie.

### Prospection réseaux sociaux (Facebook · Instagram · TikTok)

Le tableau de bord contient un second module, indépendant du scraper Google
Maps, pour les commerces joignables par message privé.

**À lire d'abord :** ces trois plateformes n'exposent **aucune API publique**
permettant de lister les commerces d'une ville, et leurs conditions
d'utilisation interdisent l'extraction automatisée. Le module ne scrape donc
rien — il organise un repérage fait depuis votre navigateur, et supprime tout
le travail de rédaction et de recopie :

1. **Où chercher** — pour chacune des 69 catégories, trois liens directs
   (recherche de pages Facebook, hashtag Instagram, recherche TikTok) filtrés
   sur Niamey. Vous parcourez, vous copiez les liens des profils.
2. **Coller les profils** — collez-les en vrac (un par ligne) : le module
   reconnaît la plateforme, extrait l'identifiant, ignore les liens qui ne sont
   pas des profils (groupes, recherches, vidéos isolées) et écarte les
   doublons. Un **collecteur** à glisser dans la barre de favoris copie d'un
   clic tous les profils visibles sur la page que vous consultez.
3. **Reprendre les commerces sans site** — reprend une session Google Maps
   existante. Les commerces dont le « site web » est en fait une page
   Facebook/Instagram/TikTok sont ajoutés directement (nom, téléphone et
   catégorie récupérés au passage) ; les autres commerces sans site vous sont
   proposés comme pistes à retrouver, avec leur lien de recherche.
4. **Message en un clic** — un bouton par prospect qui ouvre la conversation
   et copie le message personnalisé. Messenger, Instagram et TikTok
   n'acceptent pas de texte pré-rempli dans l'URL (contrairement à
   `wa.me` côté Google Maps) : le bouton fait les deux gestes, il ne reste
   qu'à coller. Le statut passe automatiquement à « Contacté ».

Les messages sont modifiables par plateforme (jetons `{nom}`, `{handle}`,
`{categorie}`, `{ville}`) et conservés dans le navigateur. Les données vivent
dans `data/output/reseaux.json`, exportable en CSV ou JSON.

> Un commerce **sans site**, ou dont le seul site est une page sociale, est le
> prospect le plus chaud pour une offre web : il vend déjà en ligne et n'a rien
> qui lui appartienne. Le bouton « Reprendre cette session » les fait remonter
> automatiquement.

### Ligne de commande

```bash
# Scrape toutes les requêtes de la config
node src/index.js

# Scrape uniquement la catégorie "hotel"
node src/index.js --requete "hotel"

# Limite le nombre de fiches pour chaque requête (override du max)
node src/index.js --max 20

# Reprend là où le précédent run s'est arrêté
node src/index.js --resume

# Force le mode headless (déconseillé : détection plus probable)
node src/index.js --headless

# Extrait 5 fiches en parallèle (plus rapide)
node src/index.js --concurrence 5

# Mode rapide : délais anti-détection réduits (plus rapide, plus risqué)
node src/index.js --rapide
```

Les options se combinent, par exemple :

```bash
node src/index.js --requete "restaurant" --max 30 --resume --concurrence 4
```

## Vitesse

Deux leviers, tous deux exposés dans le dashboard (champs « Parallélisme » et
« Mode rapide ») et en CLI :

- **Parallélisme** (`--concurrence N`, défaut 3) : nombre de fiches extraites
  simultanément. C'est le principal accélérateur (×3 ≈ 3 fois plus rapide).
- **Mode rapide** (`--rapide`) : réduit les délais aléatoires entre deux fiches
  et les pauses longues.

> ⚠️ Plus vous accélérez, plus vous multipliez les requêtes vers Google et plus
> le risque de CAPTCHA/blocage augmente. Commencez modéré (`--concurrence 3`),
> et montez seulement si vous n'êtes pas bloqué. `--resume` est votre filet de
> sécurité : relancez et le scraping reprend là où il s'est arrêté.

## Sorties

- `data/output/prospects_<AAAA-MM-JJ>.csv` — séparateur virgule, **UTF-8 avec
  BOM** (s'ouvre correctement dans Excel / Google Sheets).
- `data/output/prospects_<AAAA-MM-JJ>.json` — tableau d'objets identique.
- `data/output/scrape-<AAAA-MM-JJ>.log` — journal horodaté.
- `data/checkpoints/<categorie>.json` — état de reprise (utilisé par `--resume`).

### Champs extraits

| Champ | Description |
| --- | --- |
| `nom` | Nom du commerce |
| `categorie` | Catégorie issue de la config |
| `adresse` | Adresse postale |
| `telephone` | Numéro brut (format international si fourni) |
| `site_web` | URL du site, ou `""` |
| `note` | Note moyenne (ex : `4.3`), ou `null` |
| `nb_avis` | Nombre d'avis, ou `null` |
| `horaires` | Horaires condensés, ou `""` |
| `url_maps` | URL complète de la fiche |
| `latitude` / `longitude` | Coordonnées, ou `null` |
| `requete_source` | Requête qui a produit la fiche |
| `date_scraping` | Date ISO 8601 |

## Architecture

```
src/
  index.js       → point d'entrée CLI, arguments, orchestration
  server.js      → serveur web (API REST + SSE + statique public/)
  scraper.js     → logique Playwright (navigation, scroll, extraction)
  extractors.js  → fonctions pures d'extraction depuis le DOM
  storage.js     → écriture CSV/JSON, déduplication, checkpoints
  config.js      → chargement config + requêtes
  logger.js      → logs horodatés console + fichier
  emetteur.js    → bus d'événements (progression partagée CLI/web)
  whatsapp.js    → suivi des contacts WhatsApp + normalisation des numéros
  social.js      → registre réseaux sociaux (parsing de profils, amorces)
public/
  index.html     → tableau de bord
  style.css      → styles du tableau de bord
  app.js         → logique frontend (SSE + résultats + export)
  whatsapp.js    → panneau de prospection WhatsApp (file, quota, suivi)
  reseaux.js     → logique frontend réseaux sociaux (import, message 1 clic)
config/
  requetes.json  → liste des requêtes à scraper
```

## API web (résumé)

| Méthode | Route | Rôle |
| --- | --- | --- |
| `GET` | `/api/requetes` | Liste des requêtes de la config |
| `GET` | `/api/resultats` | Liste des sessions (dates + nb fiches) |
| `GET` | `/api/resultats/:date` | Prospects d'une session |
| `GET` | `/api/export?type=csv\|json&date=…` | Téléchargement CSV/JSON |
| `POST` | `/api/scrape` | Lance un scraping (`{categories, max, resume, navigateurVisible}`) |
| `POST` | `/api/scrape/stop` | Demande l'arrêt (coopératif) |
| `GET` | `/api/events` | Flux SSE de progression |
| `GET` | `/api/reseaux` | Registre des prospects réseaux sociaux |
| `POST` | `/api/reseaux` | Import en lot (`{texte, plateforme?, nom?, categorie?, ville?, source?}`) |
| `PATCH` | `/api/reseaux` | Mise à jour d'un prospect (`{id, statut?, nom?, note?…}`) |
| `DELETE` | `/api/reseaux?id=…` | Retrait d'un prospect |
| `GET` | `/api/reseaux/amorces` | Liens de recherche par catégorie |
| `POST` | `/api/reseaux/importer-maps` | Reprise des commerces sans site (`{date}`) |
| `GET` | `/api/reseaux/export?type=csv\|json` | Export du registre social |
| `GET` | `/api/contacts` | Suivi des contacts WhatsApp |
| `PATCH` | `/api/contacts` | Marquage d'un contact (`{numero, statut?, note?…}`) |
| `DELETE` | `/api/contacts?numero=…` | Remise à zéro du suivi d'un numéro |
| `GET` | `/api/contacts/export?type=csv\|json` | Export du suivi |

## Robustesse

- Navigateur **headful** par défaut (fenêtre 1440×900) pour limiter la détection.
- Timeouts explicites sur chaque attente + délais aléatoires (jamais de sleep
  fixe seul).
- Une fiche qui échoue n'arrête jamais le script : champ renseigné à `""`,
  warning logué, et on passe à la suivante.
- Déduplication par `url_maps` puis par `(nom + adresse)`.
- Pause longue aléatoire (15–40 s) toutes les 20 fiches.
- Fermeture propre du navigateur dans un bloc `finally`.

## Licence

MIT.
