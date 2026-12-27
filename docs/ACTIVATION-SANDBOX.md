# Phase 2 — checklist et décision d'accès (ne pas exécuter en phase 1)

## Pré-requis administrateur

- [ ] L'utilisateur a un environnement BC Online (sandbox réel, pas production).
- [ ] Le centre d'administration confirme explicitement le type Sandbox, le tenant GUID et le nom exact.
- [ ] La société de démonstration et son GUID sont identifiés; privilégier une société CRONUS ou une société QA avec données synthétiques.
- [ ] L'utilisateur a donné l'autorisation de tests **lecture seule**. Définir le périmètre et fenêtre de test avec l'admin.
- [ ] Les numéros client/article fictifs et les documents ventes/achats/factures à échantillonner sont disponibles.
- [ ] Ne pas prendre un tenant ou une société utilisée sur le projet C# par supposition; sélectionner explicitement.
- [ ] Protéger .env, reports et storage state, ne les publier ni sauvegarder dans un drive partagé.

## Activation UI
1. Vérifier la cible et les droits de lecture.
2. Autorisation UI séparée; sauvegarder état local de session puis exécuter uniquement BC011. Ajuster le profil après inspection autorisée si nécessaire.
3. Lancer BC012 à BC015. Pour vidéos/captures, demander l'accord sur données synthétiques avant activation.
4. Analyser les erreurs de configuration/données séparément des véritables anomalies. Révoquer ou expirer les accès, supprimer les états de session confidentiels selon la politique de l'organisation.
5. Activer un LLM uniquement avec fournisseur/modèle et coûts approuvés. Le runner ne publie jamais sur Jira ni GitHub.

## Ecritures commerciales : non incluses dans phase 1
Pour créer client, article ou commandes, élargir le périmètre seulement après autorisation spécifique et une stratégie de données + nettoyage. Livraison, réception, facturation et comptabilisation peuvent avoir des effets financiers; utiliser exclusivement une société jetable si ces cas sont approuvés. Pas de script d'écriture dans cette archive.
