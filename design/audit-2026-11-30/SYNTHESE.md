# Synthèse de l'audit du 2026-11-30

Neuf rapports d'agents (lecture seule) + vérifications du 2026-11-30. Les constats des agents ne sont PAS tous recoupés : chaque ligne ci-dessous dit si je l'ai vérifiée moi-même. Rapports détaillés dans ce dossier.

## Vérifié par moi
- **ENI-01** : `scummvm-page-v1.js:162` efface la partie Énigmes (appareil + serveur) de tout compte sans le repère `soreal_idle_scummvm_reinit_v3` (prévu pour Norman le 2026-11-24, jamais retiré). Risque réel de perte de partie sur un nouvel appareil avant la synchro du repère.
- **REN-01** : en anglais, « Number if you Rebirth now » et « Change » ne sont pas reconnus par `rebirth-live-v1.js` : Nombre et Variation figés (existait avant le 2026-11-29).
- **Lignes illisibles → `[]`** (`idle-local-sync-v1.js:202, 369, 389`, `moteur-local-v1.js:233`) : relu, c'est un repli volontaire (sauvegarde `avant-restauration` / `appareil-ecrase` faite avant) ; la comparaison de fraîcheur traite alors le serveur comme plus vieux. Risque faible, à surveiller, pas un bug.

## Cause de l'impression « serveur » (rapport transversal, mesures de l'agent)
Ce n'est pas la latence des clics (réaction 1 à 5 ms, confirmation du moteur 40 à 160 ms). Ce sont :
1. Un canal d'actions unique hérité du serveur (`actionMetaIdleV130_`, file de 12, dédoublonnage 700 ms) qui jette des clics et fait des réessais ; 18 des 34 opérations de `LOCALES` sont des stubs désactivés.
2. Aucun affichage immédiat pour Labos, Yggdrasil, Hacks, Barbes, Souhaits, boutiques (solde mis à jour après le Worker puis redessin complet).
3. La page re-simule l'or, les cycles et les PV en parallèle du moteur : sauts visibles (or +1e13 après un clic ; PV max affichés 1000 contre 1010 côté moteur).
4. Synchros complètes toutes les 134 ms (Machine) à 350 ms (NGU, ITOPOD, Wandoos), 159 Ko par réponse ; envoi de 54 Ko toutes les 10 s.
5. Victoire de boss : sondage de confirmation 400 ms pendant 15 s, coup final après 2,6 s.

## Lots proposés (ordre recommandé)
- **A. Sûreté et bugs certains** : ENI-01, ENI-02 (recoupement du catalogue d'AP Énigmes), META-01 (refus muets), REN-01, regex Wandoos, bug de `sorealAlPodiumV1`, boucles de requêtes du Classement et des histoires de boss hors ligne.
- **B. Anti-spoil (règle n°2)** : Classement (CHR-02), compétences d'Entraînement envoyées au client (ENT-01), 22 fragments MacGuffin (MAC-01), carte Special Prize (REG-01), Garderie (GAR-01), texte du Prêtre d'Exilé (TIT-03), bandeau Hacks/Barbes, « Tous les souhaits (229) », ids de succès masqués.
- **C. Ressenti local** : mises à jour optimistes des achats, canal d'actions sans file perdante, victoire de boss sans délai, synchros moins fréquentes et allégées, fin des re-simulations en parallèle.
- **D. Traduction** : remplacement par morceaux (« franglais »), page Labos, entrées abîmantes du dictionnaire ; test de garde.
- **E. Titans** : Auto-kill annoncé sans Régénération ni Anneau, écran « Un Titan approche » qui masque les refus, SKELETON GUARDIAN (croissance et ×1,5 à confirmer dans l'IL).
- **F. Nettoyage du code mort** : 9 lots du rapport `code-mort-global.md` (imports, ponts sans lecteur, CSS, ~1 500 lignes client héritées d'Aventure, page « Magie » ~700 lignes à confirmer avec Norman, opérations `LEGACY_DISABLED`).
- **G. Poids du dépôt** : ~103 Mo de PNG `design/apercu-*` et `cache.json` (9,9 Mo) non référencés.
