# Business Central · AI-Powered QA

**Playwright · TypeScript · Zod · Ollama · Qwen 2.5**

[Français](#français) · [English](#english) · [Architecture](docs/ARCHITECTURE.md) · [Plan QA](docs/QA-PLAN.md) · [Traçabilité](docs/MATRICE.md)

| Dernière validation locale / Latest local validation | Résultat / Result |
|---|---:|
| Business Central UI · CRONUS Canada · 312994 | **60/60** |
| Contrats et contrôles locaux / Offline checks · 94e15b | **30/30** |
| Défaut injecté / Injected fault · 244856 | **29/30** · BC008 |
| Propositions Qwen / Qwen proposals | **72** |
| Catégories historiques / Historical classifications | **4/4** |

Ces mesures datent des 26 et 27 décembre 2026. Les suites ont été exécutées séparément. Les propositions ne sont pas des tests supplémentaires.
These are separate runs from December 26–27, 2026. Proposed scenarios do not count as executed tests.

## Français

Ce projet montre comment vérifier un ERP en lecture seule, reproduire une anomalie sur un serveur local et évaluer l’aide d’un modèle de langage. **Playwright décide du verdict.** Qwen propose des scénarios et des pistes d’analyse. Chaque correction de sélecteur et chaque brouillon Jira nécessitent une revue humaine.

### Reproduire la démonstration locale

Prérequis — Node.js 24 et npm. Dans un dossier neuf, aucune configuration Microsoft ni IA n’est nécessaire. L’installation des dépendances requiert un accès au registre npm ou un cache complet.

```powershell
npm ci
npm run typecheck
npm test
npm run test:contract:defect
npm run dashboard
```

Ouvrir `Test_Results/index.html`. La première campagne locale vérifie 12 scénarios HTTP simulés et 18 contrôles du framework. La seconde injecte un total de 75 au lieu de 115 pour une vente de 100 et une taxe de 15. **Seul BC008 doit échouer** et retourner le code 1. Pour comprendre le résultat, ouvrir le rapport de cette exécution puis le brouillon Jira. Le simulateur accepte uniquement des lectures sur le serveur local.

### Couverture de l’interface

| Domaine | Cas | Exemples |
|---|---:|---|
| Clients et fournisseurs | 10 | Correspondance exacte, casse, recherche vide et réinitialisation |
| Articles | 8 | Inventaire, prix et coût unitaires, description, unité de base |
| Commandes de vente et d’achat | 16 | Références, tiers, dates, montants, remplacement de recherche |
| Factures de vente et d’achat | 16 | Solde ouvert et cohérence des montants affichés |
| Livraisons et réceptions | 10 | Numéros, recherche négative et dernière ligne chargée |

Les règles financières portent sur un échantillon de trois lignes au maximum par liste. Pour les documents ordinaires positifs de démonstration, on attend un TTC au moins égal au net et un solde ouvert compris entre zéro et le TTC. Le test local C026 vérifie les limites au cent près. Les contrôles n’effectuent ni recalcul fiscal indépendant ni rapprochement comptable.

Le profil privé CRONUS a servi aux 60 contrôles en français canadien sur une cible de démonstration expressément autorisée, nommée Production. **La cible privée est désactivée dans l’archive de diffusion.** L’empreinte de la cible autorisée reste dans le fichier local ignoré `private/cronus-target.sha256`. Son absence bloque la suite CRONUS. Le profil générique `live-ui` couvre cinq pages et exige une sandbox autorisée, des données fictives et une validation manuelle du compte. Suivre le [guide sandbox](docs/ACTIVATION-SANDBOX.md). Le projet ne lance aucune transaction métier.

### IA locale et rapports

Le mode par défaut `offline` utilise des règles déterministes. Pour utiliser un modèle Ollama déjà installé, copier `.env.example` vers `.env` uniquement si ce fichier n’existe pas et utiliser les paramètres ci-dessous.

```dotenv
AI_MODE=llm
AI_BASE_URL=http://127.0.0.1:11434/v1
AI_MODEL=qwen2.5:7b
AI_ALLOW_REMOTE=0
AI_BATCH_SIZE=3
AI_TIMEOUT_MS=600000
```

`npm run ai:generate` crée des propositions à partir des exigences. Les rapports sont générés avant l’enrichissement et mis à jour à chaque étape. Pour reprendre une campagne, remplacer `<run>` par son dossier réel dans les commandes ci-dessous.

| Commande / Command | Fonction / Purpose |
|---|---|
| `npm run report -- Test_Results/<run>` | Reconstruire le HTML / Rebuild HTML |
| `npm run resume -- Test_Results/<run>` | Reprendre l’analyse sans exécuter les tests / Resume analysis only |
| `npm run dashboard` | Actualiser l’historique / Refresh local history |
| `npm run dashboard:check` | Tester les filtres à 390 et 1440 px / Check responsive filters |
| `npm run ai:review` | Classer les cas observés et évaluer le triage / Review historical UI risk and triage |

La revue IA exige un historique CRONUS local et Qwen. Les quatre références historiques sont facultatives. Les commandes navigateur nécessitent `npx playwright install chromium`. Les rapports et vidéos privés ne sont pas fournis dans l’archive. Le tableau de bord d’une nouvelle installation se remplit avec les exécutions locales.

## English

This project combines read-only ERP checks, a local HTTP simulator and AI-assisted failure analysis. **Playwright owns the test outcomes.** Qwen suggests scenarios, priorities and possible causes. No selector is changed automatically and Jira drafts stay local.

### Run the offline suite

Use Node.js 24 and npm. Install dependencies with `npm ci`, run `npm run typecheck`, then `npm test`. Open `Test_Results/index.html` to inspect results. No Microsoft account or model is required. The offline suite covers 12 simulated HTTP scenarios and 18 framework checks. Run `npm run test:contract:defect` separately to reproduce the intentional BC008 failure. An injected gross total of 75 differs from the expected 115. Exit code 1 is expected only for this demonstration.

### What the UI evidence covers

The private French Canadian CRONUS campaign exercised nine lists across customers, vendors, items, orders, invoices, shipments and receipts. Checks cover filter reset, case-insensitive searches, missing references, the last rendered row, and consistency after replacing a search. Financial checks sample at most three rows, assume ordinary positive documents and compare displayed amounts in integer cents. They do not independently recalculate tax.

The distribution archive disables the original private target. The separate generic browser profile covers five pages in an approved sandbox. Use a read-only account and synthetic data. Confirm the tenant, environment and company before enabling the profile. Keep sign-in outside recordings. Browser sessions, raw reports and business screenshots must remain private. The local demonstration video replays QA reports and historical findings.

### Optional local AI

Use the Ollama settings above after installing the model. `npm run ai:generate` generates scenarios in small batches. Only static requirements, permitted diagnostic codes and aggregate metrics are used for model requests. Zod checks the response structure. The local score ranks UI requirements based on impact, recent failures and limited coverage. Qwen reviews the eight highest-ranked cases. Four reference classifications are a small diagnostic sample. They do not establish general model accuracy.

The GitHub Actions workflow runs offline checks only, after dependency installation. The hosted workflow has not been executed as part of this local delivery. No report, ticket or repository is published automatically by the local runner.

## Documentation

- [Architecture et flux / Architecture and data flow](docs/ARCHITECTURE.md)
- [Plan de test](docs/QA-PLAN.md) · [Matrice](docs/MATRICE.md) · [Bilan](docs/BILAN.md)
- [Documentation technique](docs/TECHNIQUE.md) · [Accès sandbox](docs/ACTIVATION-SANDBOX.md)
- [Démonstration](docs/PORTFOLIO.md) · [Sources](docs/SOURCES.md)
