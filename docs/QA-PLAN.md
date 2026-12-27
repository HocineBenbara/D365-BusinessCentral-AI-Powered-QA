# Plan QA Business Central — phase 1 (v1)

## Contrats locaux et contrôles UI
| Case | Domaine | Objectif | Niveau | Statut phase 1 |
|---|---|---|---|---|
| BC001 | Security | Société sélectionnée | HTTP local | Contrat seulement |
| BC002 | Security | Sans jeton rejeté | HTTP local | Contrat seulement |
| BC003 | Clients | Liste bornée + schéma | HTTP local | Contrat seulement |
| BC004 | Clients | Filtre exact + détail | HTTP local | Contrat seulement |
| BC005 | Fournisseurs | Liste bornée + schéma | HTTP local | Contrat seulement |
| BC006 | Articles | Stock et prix de type numérique | HTTP local | Contrat seulement |
| BC007 | Articles | Filtre exact + détail | HTTP local | Contrat seulement |
| BC008 | Vente | Cohérence net + taxe = TTC | HTTP local | Contrat seulement |
| BC009 | Achat | Cohérence net + taxe = TTC | HTTP local | Contrat seulement |
| BC010 | Finance | Cohérence facture de vente | HTTP local | Contrat seulement |
| BC011 | Clients | Page 22 en lecture | UI | Réussi · 312994 |
| BC012 | Fournisseurs | Page 27 en lecture | UI | Réussi · 312994 |
| BC013 | Articles | Page 31 en lecture | UI | Réussi · 312994 |
| BC014 | Vente | Page 9305 en lecture | UI | Réussi · 312994 |
| BC015 | Achat | Page 9307 en lecture | UI | Réussi · 312994 |
| BC016 | Expéditions | Liste et détail par ID | HTTP local | Contrat seulement |
| BC017 | Réceptions | Liste et détail par ID | HTTP local | Contrat seulement |
| BC018 | Clients | Recherche exacte | UI | Réussi · 312994 |
| BC019 | Clients | Résultat vide | UI | Réussi · 312994 |
| BC020 | Clients | Réinitialisation | UI | Réussi · 312994 |
| BC021 | Fournisseurs | Recherche exacte | UI | Réussi · 312994 |
| BC022 | Fournisseurs | Résultat vide | UI | Réussi · 312994 |
| BC023 | Fournisseurs | Réinitialisation | UI | Réussi · 312994 |
| BC024 | Articles | Recherche exacte | UI | Réussi · 312994 |
| BC025 | Articles | Résultat vide | UI | Réussi · 312994 |
| BC026 | Articles | Réinitialisation | UI | Réussi · 312994 |
| BC027 | Articles | Inventaire numérique et prix unitaire non négatif | UI | Réussi · 312994 |
| BC028 | Ventes | Références et tiers | UI | Réussi · 312994 |
| BC029 | Achats | Références et tiers | UI | Réussi · 312994 |
| BC030 | Factures ventes | Références et tiers | UI | Réussi · 312994 |
| BC031 | Factures achats | Références et tiers | UI | Réussi · 312994 |
| BC032 | Livraisons | Références et tiers | UI | Réussi · 312994 |
| BC033 | Réceptions | Références et tiers | UI | Réussi · 312994 |
| BC034 | Ventes | Recherche et cohérence | UI | Réussi · 312994 |
| BC035 | Achats | Recherche et cohérence | UI | Réussi · 312994 |
| BC036 | Factures ventes | Recherche et cohérence | UI | Réussi · 312994 |
| BC037 | Factures achats | Recherche et cohérence | UI | Réussi · 312994 |
| BC038 | Livraisons | Recherche et cohérence | UI | Réussi · 312994 |
| BC039 | Réceptions | Recherche et cohérence | UI | Réussi · 312994 |
| BC040 | Ventes | Formats dates et montants | UI | Réussi · 312994 |
| BC041 | Achats | Formats dates et montants | UI | Réussi · 312994 |
| BC042 | Factures ventes | Formats dates et montants | UI | Réussi · 312994 |
| BC043 | Factures achats | Formats dates et montants | UI | Réussi · 312994 |
| BC044 | Sales orders | Unknown document | UI | Réussi · 312994 |
| BC045 | Purchase orders | Unknown document | UI | Réussi · 312994 |
| BC046 | Posted sales invoices | Unknown document | UI | Réussi · 312994 |
| BC047 | Posted purchase invoices | Unknown document | UI | Réussi · 312994 |
| BC048 | Posted sales shipments | Unknown document | UI | Réussi · 312994 |
| BC049 | Posted purchase receipts | Unknown document | UI | Réussi · 312994 |
| BC050 | Sales orders | Last rendered record | UI | Réussi · 312994 |
| BC051 | Purchase orders | Last rendered record | UI | Réussi · 312994 |
| BC052 | Posted sales invoices | Last rendered record | UI | Réussi · 312994 |
| BC053 | Posted purchase invoices | Last rendered record | UI | Réussi · 312994 |
| BC054 | Posted sales shipments | Last rendered record | UI | Réussi · 312994 |
| BC055 | Posted purchase receipts | Last rendered record | UI | Réussi · 312994 |
| BC056 | Sales orders | Replace a search | UI | Réussi · 312994 |
| BC057 | Purchase orders | Replace a search | UI | Réussi · 312994 |
| BC058 | Posted sales invoices | Replace a search | UI | Réussi · 312994 |
| BC059 | Posted purchase invoices | Replace a search | UI | Réussi · 312994 |
| BC060 | Posted sales shipments | Replace a search | UI | Réussi · 312994 |
| BC061 | Posted purchase receipts | Replace a search | UI | Réussi · 312994 |
| BC062 | Sales orders | Gross amount check | UI | Réussi · 312994 |
| BC063 | Purchase orders | Gross amount check | UI | Réussi · 312994 |
| BC064 | Posted sales invoices | Gross amount check | UI | Réussi · 312994 |
| BC065 | Posted purchase invoices | Gross amount check | UI | Réussi · 312994 |
| BC066 | Posted sales invoices | Open balance bounds | UI | Réussi · 312994 |
| BC067 | Posted purchase invoices | Open balance bounds | UI | Réussi · 312994 |
| BC068 | Customers | Case insensitive lookup | UI | Réussi · 312994 |
| BC069 | Vendors | Case insensitive lookup | UI | Réussi · 312994 |
| BC070 | Items | Case insensitive lookup | UI | Réussi · 312994 |
| BC071 | Items | Unit cost | UI | Réussi · 312994 |
| BC072 | Items | Base unit and description | UI | Réussi · 312994 |

## Critères de sortie phase 1
- 30 contrôles de validation hors ligne réussis; typecheck sans erreur.
- Dans le contrat avec défaut volontaire, seule BC008 échoue pour incohérence arithmétique.
- Pendant la validation locale, aucune connexion au tenant, aucune écriture, aucun appel LLM distant.
- Le plan contient 72 exigences, dont 60 en interface et 12 sur le contrat local et les propositions sont liées aux exigences par ID.
- Les contrôles de sécurité du framework vérifient les opt-in, la cible, la non-transmission de données dans le triage et l'interface LLM simulée.
- Les rapports distinguent preuve contrat, exécution UI réelle et cas non exécutés.

## Périmètre suivant à autoriser
Transposition de la couverture métier du précédent portfolio C# : création/modification/blocage clients, création articles/fournisseurs, commandes de vente, lignes, release, expédition puis facturation. Ajouter commandes d'achat et réception, rapports/export (lecture ou action selon contexte). Cas financiers à exécuter seulement dans environnement isolé avec préconditions, valeurs attendues, données nommées et nettoyage approuvé. Au préalable confirmer le workflow et les locators dans l'environnement réel. Ne jamais désactiver les validations fiscales, comptables ou d'accès pour faire passer des tests.

## Mesures
Résultats distincts par suite; exécution et durée; couverture d'exigences exercées (pas une couverture exhaustive); échecs réels vs configuration/fixture; propositions IA acceptées/refusées; précision du triage après validation humaine. Pour le mode LLM, mesurer la qualité par rapport à des scénarios de référence, et documenter coût et latence sans données privées.

Les tests C027 et C028 vérifient le calcul du risque, l’exclusion des données simulées et des cas ignorés, la prise en compte des cinq dernières tentatives et la suggestion du sélecteur exact de BC039.
