# Bilan initial local du 26 décembre 2026 · Toronto

Le dossier 582ad6 s’arrêtait après le résultat Playwright, avant toute sauvegarde IA. Aucun journal persistant ne démontre un timeout. Le HTML dépendait auparavant de la fin des deux étapes. Les résultats d’origine ont été conservés. Les deux exécutions interrompues ont été enrichies.

| Vérification | Résultat |
|---|---|
| npm audit | 0 vulnérabilité signalée |
| npm run typecheck | Réussi |
| Contrat d4d27e | 25 réussites sur 25 |
| Défaut e7532b | 24 réussites, BC008 seul échec, code 1 |
| Qwen local | 15 propositions sur 582ad6 puis 17 sur e7532b, triage et brouillons Jira locaux |
| Résilience C023 | JSON invalide et timeout simulés, rapport partiel puis reprise |
| Vérification directe de la tolérance | Écarts 0 et ±0,02 acceptés, ±0,03 rejetés |
| Chromium | Tableau de bord, trois rapports enrichis et leurs rapports Playwright ouverts |
| Démo 582ad6 | WebM VP9 1440 × 900 de 26,72 secondes, quatre PNG et trace ZIP |

BC008 reçoit 75 pour un total attendu de 115. Le serveur synthétique force cet écart. Qwen classe le problème en règle métier de sévérité haute. Son hypothèse sur les devises ou arrondis ne démontre aucune cause ERP. Les propositions nécessitent une revue humaine, notamment la précision des valeurs limites.

Aucun accès Microsoft, aucune écriture métier, aucun envoi Jira et aucune publication. La CI distante, les rôles réels, les pages UI et les lectures REST en sandbox restent à valider. La vidéo du rapport ne constitue pas une preuve ERP. Après confirmation de la sandbox et de la société, commencer par BC001 puis BC002 avant les données métier. Autoriser séparément les captures et toute mutation.

## Mise à jour · contrôle UI réel autorisé

Après confirmation explicite de la cible de démonstration nommée Production, la suite cronus-ui a vérifié CRONUS Canada, Inc. en lecture seule. Exécution bf3d09, 5 réussites sur 5 en 41,5 secondes. Les cas BC011 à BC015 contrôlent le contexte de société, la page et son mode View, le titre et la grille. Aucune transaction ni validation de montants réels. Les 25 contrôles locaux ont également réussi (6810d9).

Le nom de société doit utiliser %20 pour les espaces. Le premier échec BC011 a été classé locator par Qwen (a440bb). Le titre localisé de niveau 2 comporte une ponctuation. Les vues cartes utilisent des cellules sans en-tête. Les cadres en cours de chargement peuvent avoir une URL vide. Les corrections ont été vérifiées en relançant les cinq tests.

Les PNG viennent du cadre applicatif réel. La vidéo et la trace de revue utilisent ces captures dans un navigateur hors ligne afin de garder les identifiants et le trafic authentifié hors des preuves. Le rapport final utilise les règles locales. Les brouillons restent privés. Les sessions temporaires ont été fermées. Aucun jeton API disponible et aucun appel REST de test exécuté.

## Périmètre actuel
Les tests réels utilisent uniquement le navigateur. Les contrats HTTP restent entièrement locaux. Les résultats ci-dessus sont historiques.

## Extension UI · c031bc

Le 26 décembre 2026 au soir à Toronto, Playwright a exécuté les 15 contrôles UI en 79,8 secondes, sans échec ni saut. Les dix nouveaux contrôles couvrent trois recherches exactes, trois recherches sans résultat, trois réinitialisations et le format des valeurs d’inventaire et de prix. Le prix est contrôlé comme non négatif. Les quantités et prix attendus restent à définir pour une validation comptable.

Les preuves comprennent 15 PNG du cadre applicatif et une revue hors connexion de 74,28 secondes avec trace. Les filtres ont été réinitialisés et la session temporaire fermée. La régression locale a réussi ses 25 contrôles. Avec le défaut injecté, seul BC008 a échoué.

## Extension documentaire · régression et correction de BC039

Le premier parcours complet 76c288 a donné 30 réussites et un échec. Sur la page 145, le sélecteur de BC039 correspondait à la recherche de réceptions et à la recherche d’écritures. Playwright a refusé de cliquer. Qwen a classé le problème comme erreur de sélecteur, priorité suggérée P2. Son hypothèse sur les données ne permet pas de conclure à des doublons. La vérification ciblée 897c8f a réussi après sélection du libellé exact.

Les contrôles C024 et C025 couvrent les montants en cents, les séparateurs locaux et les dates calendaires valides ou impossibles. La régression hors ligne compte 27 réussites. Avec le défaut volontaire, 26 contrôles passent et seul BC008 échoue.

## Exécution finale · 6422c6

Les 31 contrôles UI sont passés en 154 secondes sans saut ni résultat instable. Les 31 captures ont été vérifiées. Le rapport rassemble 43 propositions Qwen, dont 16 nouvelles et 27 reprises de c031bc après comparaison des exigences. Les 12 propositions de contrat local ne font pas partie des verdicts UI.

Les nouveaux contrôles portent sur les références et tiers de trois documents au maximum par liste, le format des dates et montants des commandes et factures, et la stabilité des champs après recherche du premier numéro. Les taxes ne sont pas recalculées. Aucun document n’a été créé, modifié ou comptabilisé. Les filtres ont été effacés et la session temporaire fermée.

La vidéo de démonstration utilise les captures du cadre applicatif et les rapports locaux de 76c288 et 6422c6. La trace ZIP concerne la revue hors connexion. Garder les preuves privées.

## 27 décembre 2026 · exécution 312994

60 contrôles réels en lecture seule ont réussi dans la même session sur neuf listes de CRONUS Canada. Les 29 ajouts couvrent les recherches négatives, la fin de la grille chargée, le remplacement de filtres, le contrôle des montants et des soldes sur échantillon, les recherches en minuscules et les attributs d’article. Les 28 contrôles locaux ont réussi. Le défaut volontaire donne 27 réussites et un échec BC008.

Qwen a proposé 29 scénarios supplémentaires. Les 43 propositions de 6422c6 ont été reprises après comparaison des exigences. Le rapport contient 72 propositions, dont 12 concernent les contrats locaux. Les verdicts sont exclusivement ceux de Playwright.

Les vidéos utilisent les captures applicatives. L’extrait de triage BC039 provient de l’exécution antérieure 76c288. L’échantillon financier ne couvre pas toutes les factures et ne constitue pas un rapprochement comptable.

## Phase 2 · tableau de bord et évaluation locale

36 exécutions répertoriées. Le dernier contrôle UI reste 312994 avec 60 réussites. La suite locale 94e15b compte 30 réussites. Le défaut volontaire 244856 donne 29 réussites et uniquement BC008 en échec.

Lors d’une revue intermédiaire, six motifs incompatibles avec l’historique ont été rejetés. Après restriction des choix aux motifs admissibles, 12 réponses sur 12 ont été acceptées, avec une médiane de 1,23 seconde. Qwen a proposé P1 pour chacun des huit cas. Le score local reste plus discriminant. Quatre catégories historiques concordent sur quatre, dont un défaut synthétique. Cet échantillon ne mesure pas la précision générale du modèle.
