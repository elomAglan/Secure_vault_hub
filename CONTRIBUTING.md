# Guide de contribution

Merci de votre intérêt pour **SecureVault** ! Ce document décrit la marche à suivre pour contribuer au frontend.

## Prérequis

- Node.js 22+ (version utilisée par la CI ; requise par Vitest et jsdom)
- npm

## Démarrage rapide

```bash
# 1. Forkez le dépôt puis clonez votre fork
git clone https://github.com/VOTRE_PSEUDO/Secure_vault_hub.git
cd Secure_vault_hub

# 2. Configurez l'environnement
cp .env.example .env.local
# NEXT_PUBLIC_DEMO_MODE=false pour appeler une vraie API (NEXT_PUBLIC_API_URL)

# 3. Installez les dépendances et lancez le serveur de développement
npm ci
npm run dev   # http://localhost:3000
```

## Convention de commits

Ce projet suit les [Conventional Commits](https://www.conventionalcommits.org/). Chaque commit est préfixé par un type :

| Type | Usage |
|------|-------|
| `feat` | Nouvelle fonctionnalité |
| `fix` | Correction de bug |
| `docs` | Documentation uniquement |
| `style` | Mise en forme, sans changement de comportement |
| `refactor` | Refactorisation sans changement de comportement |
| `perf` | Amélioration de performance |
| `test` | Ajout ou correction de tests |
| `chore` | Maintenance (dépendances, configuration) |
| `ci` | Workflows GitHub Actions |

Exemples :

```text
feat(dashboard): add session revocation
fix(auth): keep "remember me" tokens in a single storage
docs(readme): document NEXT_PUBLIC_DEMO_MODE
```

## Workflow de contribution

1. Créez une branche à partir de `main` : `git checkout -b feat/ma-fonctionnalite`
2. Développez votre changement.
3. Vérifiez-le localement : `npm run check` (lint, typecheck, tests et build, comme la CI).
4. Ouvrez une Pull Request vers `main` en remplissant le modèle.
5. Attendez que la CI soit verte avant la fusion.

## Standards de qualité

- **TypeScript strict** : `npm run typecheck` sans erreur. Évitez `any` : les avertissements existants sont une dette à résorber, pas un modèle.
- **Lint** : zéro erreur ESLint (`npm run lint`).
- **Tests** : tout changement de logique (authentification, stores, utilitaires) s’accompagne d’un test Vitest placé à côté du fichier (`fichier.test.ts`). La couverture ne doit pas passer sous les seuils de `vitest.config.mts` (`npm run test:cov`).
- **Composants** : réutilisez `components/ui` (shadcn/ui) et `components/shared` avant d'en créer de nouveaux. Ne définissez jamais un composant à l'intérieur d'un autre : il serait recréé à chaque rendu.
- **Appels API** : passez par `lib/api.ts` (jeton et rafraîchissement automatiques) et les services de `app/services/`.
- **Configuration** : lisez les variables d'environnement via `lib/config.ts`. Aucune variable `NEXT_PUBLIC_*` ne doit contenir de secret.
- **Sécurité** : ne stockez jamais de jeton ailleurs que via `saveTokens` / `clearTokens`. Les redirections construites à partir de l'URL passent par `safeRedirectPath`.

## Licence

En contribuant, vous acceptez que vos contributions soient publiées sous licence MIT (voir [LICENSE](./LICENSE)).
