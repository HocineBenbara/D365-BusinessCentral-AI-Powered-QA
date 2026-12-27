# Architecture et exploitation

Le workflow GitHub Actions qa.yml lance npm ci, le contrôle TypeScript puis la suite contractuelle sans accès ERP. Playwright utilise le serveur HTTP local et les fixtures de tests/contract/mock.ts. Les suites live-ui et cronus-ui utilisent le navigateur. Le client BcApi limite les lectures à 127.0.0.1 et vérifie les schémas. BcListPage vérifie le contexte de la page et les repères du profil anglais.

## Traitement

1. scripts/run.ts conserve les exigences et le code de sortie Playwright par exécution. results.json reste la référence.
2. scripts/enrich.ts produit un premier HTML puis traite les anomalies avant les scénarios. run.json indique la phase et les erreurs. Le code du runner est non nul si Playwright ou l’enrichissement échoue.
3. src/ai.ts envoie des exigences statiques et des codes filtrés à Ollama. Zod vérifie les objets et les identifiants. Le risque détermine la priorité des scénarios. Pour les anomalies, les sévérités haute, moyenne et basse donnent respectivement P1, P2 et P3. La suggestion de sélecteur est un exemple fixe à contrôler dans le contexte du profil. Aucune application automatique.
4. scripts/report.ts lit les résultats et reconstruit le tableau de bord. npm run resume -- Test_Results/<run> réutilise les étapes complètes de même mode et modèle. Un lot interrompu impose de reprendre la génération des scénarios. Le délai de 600 secondes concerne chaque requête. Une erreur ne déclenche aucun changement automatique de fournisseur.

## Preuves

Pour un rapport synthétique avec défaut et analyse Qwen, exécuter node scripts/demo.ts Test_Results/<run> avec Chromium Playwright installé. La vidéo montre la consultation du rapport. Les captures ERP nécessitent un consentement distinct. Garder les traces brutes privées car elles peuvent contenir des données réseau ou de session. Contrôler chaque export avant partage.

## Références Microsoft Learn

- [Lecture des expéditions](https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/api-reference/v2.0/api/dynamics_salesshipment_get)
- [Lecture des réceptions](https://learn.microsoft.com/en-us/dynamics365/business-central/dev-itpro/api-reference/v2.0/api/dynamics_purchasereceipt_get)

## Contrôles de documents

DocumentList lit les cellules accessibles et les associe aux titres de colonnes. Les listes de commandes exigent un état. Les documents reportés exigent un compteur d’impressions entier. Les dates sont validées par conversion ISO aller-retour et les montants en cents entiers. La comparaison après recherche se fait en mémoire. La grille des documents doit contenir plusieurs lignes une fois la recherche effacée.

Pages de référence Microsoft Learn pour les listes reportées
- [Ventes, factures 143](https://learn.microsoft.com/en-us/dynamics365/business-central/application/base-application/page/microsoft.sales.history.posted-sales-invoices)
- [Achats, factures 146](https://learn.microsoft.com/en-us/dynamics365/business-central/application/base-application/page/microsoft.purchases.history.posted-purchase-invoices)
- [Ventes, livraisons 142](https://learn.microsoft.com/en-us/dynamics365/business-central/application/base-application/page/microsoft.sales.history.posted-sales-shipments)
- [Achats, réceptions 145](https://learn.microsoft.com/en-us/dynamics365/business-central/application/base-application/page/microsoft.purchases.history.posted-purchase-receipts)

## Vérification et reprise des propositions

Pour réutiliser des propositions Qwen après extension des exigences, utiliser `node --env-file=.env scripts/extend-proposals.ts Test_Results/<source> Test_Results/<destination>` en mode llm. Le modèle doit être identique à celui de la source. Les exigences sont comparées champ par champ avant réutilisation. Les propositions restantes sont générées par lots. La commande remplace les propositions de la destination, puis actualise son rapport sans modifier les verdicts.

La commande `node scripts/verify-cronus.ts Test_Results/<exécution>` vérifie une régression UI complète, la correspondance avec les exigences UI et les fichiers de preuve. Elle ouvre les rapports hors connexion.

## Hypothèses financières des données de démonstration

BC062 à BC065 supposent une taxe non négative sur les documents ordinaires dont le net est positif. BC066 et BC067 supposent un solde entre zéro et le TTC positif. Le test échoue si aucun document admissible ne figure dans les trois premières lignes. Les montants sont comparés dans la devise de chaque document, en cents entiers. Les crédits, ajustements et règles particulières nécessitent une revue métier. Ces contrôles ne déterminent ni le taux de taxe ni la justesse comptable des écritures.

Les contrôles de fin de liste ciblent la dernière ligne chargée dans le navigateur. Les tests de remplacement recherchent successivement deux références sans vider le champ intermédiaire. Les recherches sont effacées en fin de test et la session est fermée.

## Phase 2 · historique et revue

Le classement ne retient que cronus-ui, par exigence et date décroissante. Impact élevé, moyen ou faible de 40, 25 ou 10 points. Ajouter 20 si la dernière tentative a échoué ou est instable, 10 par incident parmi les cinq dernières tentatives avec plafond de 20, 10 si moins de deux observations et 10 si absent de la dernière exécution. Un cas ignoré ne compte pas comme une tentative. Le score mesure une priorité de vérification. Un échec de sélecteur peut donc augmenter ce score.

Le modèle local propose une priorité pour les huit premiers contrôles. Les catégories proposées sont limitées par les données observées et associées à une explication prédéfinie. Une nouvelle exécution UI masque les recommandations antérieures jusqu’à la prochaine revue. Les suggestions de sélecteurs viennent de règles locales et doivent être validées sur la page. Aucun correctif automatique.

Les métriques dans Test_Results/review.json et Test_Results/reviews/ incluent le temps de chaque requête avec validation. La médiane porte sur les réponses acceptées. L’échantillon historique facultatif est lié aux exécutions a440bb, 338ccd, 76c288 et e7532b. Une catégorie correcte ne garantit ni une cause exacte ni une bonne recommandation. Sans ces archives, le nombre de cas évalués diminue.
