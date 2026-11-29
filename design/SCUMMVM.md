# ScummVM dans Soreal IDLE (menu « Énigmes »)

Décisions de Norman (2026-11-22) : un menu de la liste (comme Time Machine), jeu affiché instantanément avec la partie déjà chargée, jouable au doigt sur téléphone, n'importe quel jeu ScummVM déposé dans un dossier R2, un jeu par difficulté, choisi plus tard. Chaque progrès dans le jeu (même ramasser un objet) rapportera un peu d'AP : étape suivante.

## Disposition R2 (seau `soreal`, préfixe `scummvm/`), servie par `GET /api/idle/scummvm/<jeton>/<clé>` (voir « Qui a accès »)
- `moteur/` : `scummvm.html`, `scummvm.js`, `scummvm.wasm`, `data/…` (moteur compilé ; 42 Mo + 11 Mo de données). Cache une semaine.
- `jeux/<dossier>/…` : fichiers d'un jeu et `index.json` (`{nom: taille}`). Revalidé à chaque fois (ETag).
- `jeux.json` : `{"jeux":[{"id":"dott","nom":"Day of the Tentacle","dossier":"DOTT","cible":"tentacle","difficulte":"normal"}]}` (une entrée par difficulté : normal, evil, sadistic).

## Où placer le jeu sur R2, et l'INTERRUPTEUR (fermé par défaut)
Tout se range dans le seau **`soreal`**, sous le préfixe **`scummvm/`** (voir la disposition ci-dessus) ; l'outil `scummvm-envoyer.mjs` place les fichiers aux bonnes clés.
**Tant que l'objet `scummvm/ouvert` n'existe pas, rien n'est accessible aux joueurs** : la route répond 404 pour tous les fichiers et le menu « Énigmes » reste caché.
Ouvrir (effet en moins d'une minute, sans redéploiement) : `echo 1 > ouvert.txt && npx wrangler r2 object put soreal/scummvm/ouvert --file ouvert.txt --remote`.
Fermer : `npx wrangler r2 object delete soreal/scummvm/ouvert --remote`.
En local (`SCUMMVM_DOSSIER`) : ouvert si le miroir contient `scummvm/ouvert`.

## Qui a accès (contrôle par COMPTE, 2026-11-22)
Décision de Norman : « donne l'accès au jeu à mon compte uniquement » (jeu du commerce : aucun autre joueur ne doit pouvoir télécharger ses fichiers, même en connaissant l'adresse). Les fichiers ne sont plus publics.
- **Liste d'accès** : objet R2 `scummvm/acces.json` = `{"admins":true,"comptes":["adresse@du.compte"],"tous":false}`. `admins:true` = l'administrateur (celui que reconnaît `estAdminSorealIdle`, donc le compte de Norman) ; `comptes` = adresses e-mail en plus (minuscules) ; `tous:true` = tout joueur connecté. Absent ou illisible = personne. L'interrupteur `scummvm/ouvert` reste le MAÎTRE (absent = fermé pour tous, même l'administrateur). Mémo de 30 s : effet en moins d'une minute.
- **Envoyer la liste** : écrire un fichier `acces.json` puis `node cloudflare/tools/scummvm-envoyer.mjs acces acces.json` (valide puis envoie ; `--local <dossier>` / `--simuler` comme les autres commandes).
  - Norman seul : `{"admins":true,"comptes":[],"tous":false}`
  - Ajouter un compte : ajouter son adresse à `comptes`, renvoyer. Retirer : l'enlever, renvoyer (son jeton est refusé en moins d'une minute).
  - Ouvrir à tout le monde (plus tard) : `{"admins":true,"comptes":[],"tous":true}`.
  - Fermer pour tous : supprimer `scummvm/ouvert` (voir plus haut), ou envoyer `{"admins":false,"comptes":[],"tous":false}`.
- **Jeton** : `POST /api/v1/scummvm-acces` (jeton de session du joueur) répond `{ok, autorise, jeton, expire}` ; sans droit : `autorise:false`, jamais de jeton. Le jeton `base64url(charge).base64url(signature)` (HMAC-SHA256 ; charge `{c: adresse du compte, e: expiration en secondes, a: 1 si le droit venait du drapeau administrateur}`) vit de 12 à 24 h (expiration arrondie à une borne de 12 h : le même jeton, donc la même adresse et le même cache du navigateur, pendant une tranche ; le client le redemande toutes les 60 s).
- **Clé de signature** : aucun secret de ticket ou de session n'est lisible depuis le Worker (jetons de session opaques, gardés dans le Durable Object). Le Durable Object crée donc UNE clé aléatoire de 256 bits (table `idle_meta`, clé `scummvm_secret_v1`, route interne `/__soreal-idle-v1/scummvm-secret`, exclue des sauvegardes `backup-all`). Un secret Worker `SOREAL_IDLE_SCUMMVM_SECRET` (16 caractères au moins), s'il est posé, est utilisé à sa place. Changer la clé invalide tous les jetons (ils sont redemandés dans la minute).
- **Fichiers** : `/api/idle/scummvm/<jeton>/<clé>` ; la route vérifie signature, expiration ET que le compte est encore dans la liste. Tout refus = 404. Les chemins absolus du moteur (`/data/…`, `/scummvm.ini`, `/api/idle/scummvm/jeux/…`) n'ont pas de jeton : acceptés seulement si le `Referer` (même origine) commence par `/api/idle/scummvm/<jeton valide>/`. `Cache-Control` privé. L'ancien `GET /api/idle/scummvm/ouvert` public n'existe plus.
- **Fonction partagée** (pour protéger d'autres routes, ex. sauvegardes) : `idleScummvmCompteAutoriseV1(env, utilisateur)`, `idle-scummvm-acces-v1.js`, avec `utilisateur = {email, emails?, emailConnexion?, admin}` ; l'identité vérifiée d'une session s'obtient par `idleScummvmIdentiteSessionV1(env, jetonDeSession)`.
- **Local** (`SCUMMVM_DOSSIER`) : aucun contrôle de compte, tout jeton est accepté (premier segment retiré), `POST /api/v1/scummvm-acces` répond `autorise:true, jeton:"local.local"` si le miroir contient `scummvm/ouvert` ; le miroir contient un exemple `scummvm/acces.json`.
- Limite connue : le moteur demande ses chemins absolus avec le `Referer` de la page ; une partie de plus de 12 à 24 h sans rechargement peut voir ces chemins refusés une fois le jeton expiré. L'exe et l'APK relaient la demande de jeton (`/api/v1/scummvm-acces`) mais ne servent pas les fichiers eux-mêmes (comme avant).

## Mettre un jeu en ligne
```
node cloudflare/tools/scummvm-envoyer.mjs jeu <dossier-du-jeu> --nom <dossier>      # envoie sur R2 (wrangler)
node cloudflare/tools/scummvm-envoyer.mjs catalogue jeux.json
node cloudflare/tools/scummvm-envoyer.mjs moteur <dossier-du-moteur>                # une fois, ou à la mise à jour du moteur
```
`--local <dossier>` copie dans un miroir (dossier `.scummvm-miroir/`, ignoré par git) pour `SCUMMVM_DOSSIER=.scummvm-miroir` de `local-dev-server.mjs` ; `--simuler` liste sans rien faire.

## Lancement d'un jeu
La page lance `scummvm.html#--path=/data/games/<dossier> --save-slot=0 <cible>` : ScummVM détecte le jeu à partir de son dossier (aucune entrée dans `scummvm.ini`), et reprend l'autosave. Il faut que le moteur ait le plugin de la famille du jeu (`data/plugins/lib<moteur>.so`, ex. `libscumm.so` pour Day of the Tentacle).

## Limites et points d'attention
- La page de démonstration d'origine envoyait des rapports d'erreurs à Sentry : l'outil la nettoie ; rien ne doit sortir de notre origine.
- ScummVM est sous licence GPL : publier les sources de toute modification du moteur ; le binaire de démonstration (Christian Kuendig) sert aux essais, à remplacer par notre compilation (`dists/emscripten/build.sh`) avant publication.
- Les jeux doivent être gratuits et redistribuables, ou fournis par le joueur.
- Sauvegardes : IndexedDB `/home/web_user` (table `FILE_DATA`, `saves/…`) de la même origine ; leur copie sur le compte est une étape suivante (le crédit d'AP par progrès est décrit plus bas).

## AP par progrès (2026-11-22)
Décisions de Norman : chaque progrès dans le jeu rapporte un peu d'AP, même ramasser un objet ; AP BRUT (le multiplicateur d'AP du joueur ne s'applique pas) ; plafond PAR JEU (150 000 AP pour Day of the Tentacle), chaque jeu du catalogue a le sien et ses propres crédits.
- Catalogue : `jeux.json` peut déclarer par jeu `"ap":{"plafond":150000,"parUnite":53}` (nombres strictement positifs, validés par `scummvm-envoyer.mjs catalogue`). Sans bloc `ap`, le jeu ne rapporte rien.
- Calcul de `parUnite` : plafond / nombre d'unités possibles du lecteur, arrondi au plus proche : 150 000 / (800 objets + 2 048 indicateurs = 2 848) = 52,67, soit 53. Une partie réelle n'atteint qu'une partie des 2 848 unités possibles (la plupart des objets n'entrent jamais dans un inventaire) : le plafond est un maximum, pas une cible.
- Lecteur (`modules/scummvm-sauvegarde-v1.js`) : ScummVM écrit un autosave dans IndexedDB `/home/web_user`, table `FILE_DATA`, clé `/home/web_user/saves/<cible>.s00` (gzip). Le contenu est celui de `ScummEngine::saveLoadWithSerializer` (engines/scumm/saveload.cpp, version de format 124, la seule acceptée) ; chaque taille du lecteur est une ligne de ce code, et la lecture n'est reconnue que si elle atteint EXACTEMENT le dernier octet (ressources verrouillées, état du CD, bloc son, jeu de caractères). Sinon : aucun crédit, jamais de valeur devinée.
- Unités retenues : objet global possédé par un acteur (propriétaire 1 à 14), indicateur (bitVars) à 1. Mémoire « déjà vu » (jamais redescendante) dans le navigateur (`soreal_idle_scummvm_progres_v1`, bitset par jeu). Les unités vraies au départ de la partie (`depart` du profil) ne comptent pas.
- Non retenues : variables globales (_scummVars) : minuteurs, aléa, temps et variables de travail du script se mélangent aux faits de scénario, sans règle vérifiable (TODO : établir une liste sûre sur des parties jouées jusqu'au bout ; le lecteur les décode déjà).
- Moteur : action `scummvmProgres` { jeu, unites, plafond, parUnite } (`src/idle-scummvm-progres-v1.js`, opération générique d'actions : le contrat du protocole ne change pas) ; état `systems.scummvm.data.jeux[id] = {unites, apCredite}` ; borne absolue `IDLE_SCUMMVM_AP_MAX_PAR_JEU_V1` (1 000 000, choix SOREAL à valider, inscrit au registre des constantes).
- Client : `modules/scummvm-progres-v1.js` (une attente de 30 s replanifiée tant que le jeu tourne, et à la fermeture de la page ; n'envoie que si le nombre d'unités a augmenté). La page montre seulement « AP gagnés avec ce jeu : N ».
- Tests : `idle-scummvm-sauvegarde-v1` (lecteur sur deux vraies sauvegardes, `cloudflare/tests/references/scummvm-tentacle-*-v1.bin`), `idle-scummvm-progres-moteur-v1`, `idle-scummvm-progres-client-v1`.

## Trophées par jeu (2026-11-22)
Décision de Norman : « une liste nous-mêmes, pour que le joueur puisse voir ce qu'il a débloqué et pour combien d'AP ». Chaque jeu peut avoir sa liste de trophées ; elle remplace le gain « par unité » pour ce jeu (un jeu sans liste valide garde `scummvmProgres`).
- Fichier : `scummvm/jeux/<dossier>/soreal-trophees.json` (servi par `/api/idle/scummvm/jeux/<dossier>/soreal-trophees.json`) :
  `{"version":1,"trophees":[{"id":"livret-suisse","nom":{"fr":"…","en":"…"},"ap":1500,"objets":[352],"bits":[]}]}`
  `id` unique `[a-z0-9-]` (60 caractères au plus), `ap` entier > 0 (AP BRUT, aucun multiplicateur), `nom` français ET anglais, `objets` = identifiants d'objets globaux SCUMM, `bits` = indices de bitVars. Au moins un objet ou un bit par trophée.
- Condition : le trophée est obtenu dès qu'UN des objets a été possédé par un acteur (propriétaire 1 à 14) OU qu'UN des bits a été à 1 (mémoire « déjà vu » du suivi, départ de partie exclu : les unités vraies au début ne comptent pas, un trophée dont l'objet est déjà au départ ne sortirait jamais, voir `PROFILS.tentacle.depart`).
- Plafond par jeu : celui du catalogue (`ap.plafond`, 150 000 pour Day of the Tentacle) ; la somme des AP des trophées doit rester inférieure ou égale à ce plafond (l'outil affiche la somme). Un trophée est crédité UNE fois (état `jeux[id].trophees = {id: AP crédité}`, `jeux[id].ordre = [ids]` dans l'ordre d'obtention) ; modifier l'`ap` d'un trophée déjà crédité ne change rien pour les joueurs qui l'ont.
- Moteur : action `scummvmTrophees` { jeu, plafond, trophees:[{id,ap}] } (`src/idle-scummvm-progres-v1.js`), opération générique d'actions, protocole inchangé. Un jeu qui a des trophées crédités n'accepte plus `scummvmProgres`.
- Client : `modules/scummvm-progres-v1.js` (lit le fichier, évalue les conditions à chaque lecture de sauvegarde, n'envoie que les trophées nouveaux) ; `modules/scummvm-page-v1.js` (bloc « Trophées » sous le jeu). Fichier absent ou invalide : aucune erreur, repli sur le gain par unités.
- Anti-spoil (règle n°2) : la page montre seulement les trophées obtenus (nom dans la langue du jeu Soreal, AP gagnés) et « AP gagnés avec ce jeu : N » ; jamais les autres, jamais leur nombre ni le total possible ; rien du tout tant qu'aucun n'est obtenu. Le fichier, lui, est public (un joueur curieux peut le lire dans le réseau) : ne pas y mettre de texte qui raconte le scénario.
- Ajouter un trophée : repérer l'identifiant de l'objet (table `cloudflare/tests/references/scummvm-tentacle-objets-v1.json`, id -> nom ; journal d'étalonnage ci-dessous), l'ajouter au fichier, `node cloudflare/tools/scummvm-envoyer.mjs trophees <fichier.json> --nom <dossier>` (validation puis envoi ; `--local .scummvm-miroir` pour le miroir). Exemple d'essai : `.scummvm-miroir/scummvm/jeux/DOTT/soreal-trophees.json`.
- Journal d'étalonnage (outil de mise au point, jamais affiché) : à chaque unité nouvelle vue par le suivi, `{u, t}` est ajouté à `localStorage.soreal_idle_scummvm_journal_v1` (une liste par jeu, 3000 entrées au plus, clé exclue de la synchro du compte). Lecture dans la console du navigateur : `window.__SOREAL_IDLE_SCUMMVM_JOURNAL_V1__()` renvoie `{dott:[{u,t,type:'objet'|'bit',id}]}` (objet : `u` < 800 = identifiant de l'objet ; bit : `u` - 800). `t` est l'instant de la lecture de la sauvegarde (une lecture toutes les 30 s ; ScummVM n'écrit l'autosave que de temps en temps). Les noms viennent de la table de référence, pas du client.
- Table des objets : `.scummvm-miroir/dott-objets.txt` (id, salle, nom), extraite de `TENTACLE.001` par `.scummvm-miroir/dott-extraire-objets.mjs` (accents absents de l'extraction : normal).

## Courbe d'AP à 348 unités et recalage (2026-11-29)
Décision de Norman : « j'ai absolument tout fait (chaque dialogue, chaque objet) et je suis à 348 découvertes : il faut que ce chiffre soit le maximum ». Relevé dans son Chrome (mémoire `soreal_idle_scummvm_progres_v1`) : 348 unités = 48 objets + 300 indicateurs, tous entre 0 et 361 ; les indicateurs restants du lecteur (dont ceux de Maniac Mansion, absent de notre version) ne se déclenchent jamais.
- Catalogue (`scummvm/jeux.json` sur R2, envoyé par `scummvm-envoyer.mjs catalogue`) : `unitesReference` 400 -> **348** (plafond 150 000, croissance 100, bonus de fin 50 000 inchangés).
- Moteur : `IDLE_SCUMMVM_COURBES_V1` (`idle-scummvm-progres-v1.js`, mêmes valeurs que le catalogue : à tenir à jour ensemble) et `idleScummvmRebaserCourbesV1`, appelée à chaque synchro : un enregistrement `jeux[id]` SANS repère `courbe` est recalé UNE fois (AP crédité = F(unités vues), l'écart est appliqué à l'AP du joueur, jamais sous 0 ; bonus de fin offert si la partie est complète) puis marqué. Chaque crédit pose `courbe` (référence du catalogue, 0 = gain linéaire) : un enregistrement marqué n'est plus jamais recalé. Test : `idle-scummvm-courbe-recalee-v1`.
- Lecture admin : `GET /api/v1/local/sauvegardes?email=` renvoie aussi, pour les 12 sauvegardes les plus récentes, `scummvm: { jeux, ap }` (unités, AP crédité, repère, bonus, AP du joueur).
- Remise à zéro de Norman le 2026-11-29 (compte administrateur) : `recommencer(true)` de la page Énigmes (−81 631 AP, enregistrement effacé, mémoire de découvertes vidée) + suppression de `tentacle.c00` (sauvegarde temporaire de ScummVM, non couverte par l'effacement standard qui ne vise que les `.sNN`).

### Mise à jour du même jour : 350 unités (offre d'emploi et prospectus comptés)
Norman : « l'offre d'emploi et le prospectus, ça devrait compter » (les objets 300 et 301, en poche dès le début de partie, étaient exclus par `PROFILS.tentacle.depart` ; seuls le scalpel 709, le livre 710 et l'ouvre-boîtes 711 le restent, `scummvm-sauvegarde-v1.js`). Une partie complète vaut donc 348 + 2 = **350** unités : catalogue `unitesReference` 348 -> 350 (R2, 2026-11-29) et `IDLE_SCUMMVM_COURBES_V1.dott.reference` = 350. Le repère de courbe 348 est « abandonné » (`COURBES_OBSOLETES_V1`) : un enregistrement qui le porte est recalé une fois sur 350, comme un enregistrement sans repère.
