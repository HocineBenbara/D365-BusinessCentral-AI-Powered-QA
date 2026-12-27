# Valorisation portfolio — D365 Business Central AI-Powered QA

## Pitch (EN)
Microsoft Dynamics 365 Business Central QA framework using Playwright TypeScript and a reviewable AI-assisted workflow. The 60 read-only UI tests cover list navigation, searches, filter reset, inventory and price formats, orders, invoices, shipments and receipts. Offline contract tests validate the framework without contacting Business Central. LLM-based test proposals and triage are schema-validated and require human approval.

## Démonstration phase 1
1. Ouvrir le projet TypeScript et montrer les endpoints documentés et la protection de cible.
2. Ouvrir le rapport réel de validation contractuelle (pas un rapport BC).
3. Présenter les 12 scénarios HTTP simulés sur localhost.
4. Comparer le run standard et le défaut de calcul simulé BC008.
5. Montrer le triage, le brouillon Jira et les 72 propositions basées sur les exigences.
6. Montrer la revue des contrôles UI autorisés.

## À ne pas revendiquer avant validation
- « Tests réussis sur Business Central Online ».
- « LLM réel utilisé » si seul le mode offline/serveur simulé a été exécuté.
- « Self-healing automatique », « défaut Microsoft détecté » ou « tickets créés dans Jira ».
- Publication de preuves UI, tenant IDs, données métier ou token.

## Comparaison avec les autres projets
- Projet précédent : Playwright + C# / NUnit, automatisation fonctionnelle Business Central.
- Nouveau projet : Playwright + TypeScript, UI, tests de contrat, IA pour proposition et triage, validation Zod, sécurité de cible, CI locale.

## Vidéo locale de présentation

La commande `node scripts/portfolio.ts` exige les archives UI privées, la revue Qwen et le rapport BC008. Elle rejoue hors connexion les résultats Playwright et les filtres du tableau de bord dans Chromium. La vidéo muette utilise des légendes françaises. Les captures de fiches, le navigateur de connexion et les traces réseau ne sont pas intégrés. Le rendu reste sous Test_Results et doit être vérifié avant toute diffusion.
