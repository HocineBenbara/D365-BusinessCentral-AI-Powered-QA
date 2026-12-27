# Architecture · Playwright, TypeScript et Ollama

## Exécution / Execution

```mermaid
flowchart TB
  CLI["npm · scripts/run.ts"] --> Scope{"Suite choisie"}
  Scope --> Contract["contract · 30 contrôles locaux"]
  Scope --> Fault["contract-fault · BC008 injecté"]
  Scope --> UI["Interface · accès autorisé"]
  Contract --> Mock["HTTP 127.0.0.1 · données fictives"]
  Fault --> Mock
  UI --> Gate["Vérifier cible, société et mode View"]
  Gate --> Pages["Objets de page · recherche et listes"]
  Pages --> Results["Playwright · results.json"]
  Mock --> Results
  Results --> HTML["Rapport HTML initial"]
  HTML --> Review["Triage et propositions facultatives"]
  Review --> Final["Rapport enrichi et brouillons Jira"]
  Results --> History["Historique des verdicts"]
  History --> Dashboard["Tableau de bord local"]
  Final --> Dashboard
```

Playwright produit les verdicts. Le rapport initial reste disponible si une étape IA échoue. Les suites locales ne contactent pas Microsoft. Les preuves de navigation restent sous Test_Results.

Playwright owns the test outcomes. The initial report remains available if AI processing fails. Local contracts use a loopback server. The portfolio video replays report pages offline.

## Données et validation / Data and validation

```mermaid
sequenceDiagram
  participant P as Playwright
  participant R as Rapport local
  participant Z as TypeScript et Zod
  participant Q as Qwen via Ollama
  participant H as Revue humaine
  P->>R: Résultats et preuves privées
  R->>Z: Identifiants, codes autorisés, métriques
  Z->>Q: Exigences statiques et contexte filtré
  Q-->>Z: JSON proposé
  alt Réponse et identifiants valides
    Z-->>R: Hypothèses, priorités et scénarios
  else Délai dépassé ou réponse rejetée
    Z-->>R: Étape incomplète et diagnostic
  end
  R->>H: Vérifier les suggestions et les preuves
```

Le classement utilise uniquement les tentatives CRONUS. Les incidents simulés servent aux contrôles de régression et à l’évaluation du triage. Aucun appel IA ne modifie les verdicts, les sélecteurs ou les données métier.

The risk ranking uses CRONUS attempts only. Simulated faults support regression checks and triage evaluation. Model responses never modify verdicts, selectors or business data.

## Frontières de diffusion / Distribution boundaries

| Élément / Asset | Usage |
|---|---|
| Code, contrats, exigences, profil et documentation | Archive source locale / Local source archive |
| .env, private, .generated, Test_Results, Example_Results | Privé, hors archive / Private, excluded |
| Cible CRONUS d’origine | Désactivée dans la copie / Disabled in the distribution copy |
| Vidéo et capture de présentation | Fichiers locaux séparés, revue avant diffusion / Separate local files, review before sharing |

