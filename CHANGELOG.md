# Changelog

Tous les changements notables de ce projet sont documentés dans ce fichier.

Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/), et ce projet suit les [Conventional Commits](https://www.conventionalcommits.org/).

## [Unreleased]

### Ajouté
- Fichiers de gouvernance : LICENSE (MIT), CODE_OF_CONDUCT, CONTRIBUTING, SECURITY, CHANGELOG, CODEOWNERS.
- Modèles de Pull Request et d'Issue, configuration Dependabot.
- CI GitHub Actions : lint, typecheck, build.
- ESLint (`eslint-config-next`), scripts `typecheck` et `check`.
- Mode démo configurable (`NEXT_PUBLIC_DEMO_MODE`) et composant `DemoBackendModal`.
- `lib/config.ts` : configuration publique centralisée et `safeRedirectPath`.
- En-têtes de sécurité HTTP.
- `.env.example`.

### Modifié
- Connexion et inscription réellement branchées sur l'API lorsque le mode démo est désactivé, avec retour vers la page demandée (`?next=`).
- README réécrit (stack, routes et architecture à jour).
- Les erreurs TypeScript ne sont plus ignorées au build.

### Corrigé
- « Se souvenir de moi » : les jetons étaient enregistrés à la fois en `localStorage` et en `sessionStorage`.
- Le refresh token n'est plus stocké dans un cookie.
- Les jetons OAuth ne restent plus dans l'URL ni dans l'historique.
- `proxy.ts` n'accepte plus un cookie qui n'est pas un JWT comme session.
- `/docs` : bloc de code recréé à chaque rendu ; `/dashboard/billing` : `Date.now()` appelé pendant le rendu.
- Lien du portfolio mis à jour.

### Supprimé
- 31 composants UI, 2 hooks et un service en double inutilisés ; dépendances ramenées de 53 à 24.
- Fichiers qui n'avaient pas leur place dans le dépôt : logs, archive zip, cache TypeScript, `.vscode`.
