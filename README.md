# SecureVault — Frontend

[![CI](https://github.com/elomAglan/Secure_vault_hub/actions/workflows/ci.yml/badge.svg)](https://github.com/elomAglan/Secure_vault_hub/actions/workflows/ci.yml)
[![Licence MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](./LICENSE)

Frontend de **SecureVault**, une plateforme d'authentification *as-a-service* (dans l'esprit de Clerk ou Auth0) : les développeurs créent un projet, récupèrent leurs clés et intègrent l'inscription, la connexion et l'OAuth à leur application grâce au SDK `@vaultsecure/js`.

> **Mode démo.** Le backend n'est pas encore déployé publiquement. Par défaut, les formulaires de connexion et d'inscription affichent une fenêtre de contact au lieu d'appeler l'API (voir [Variables d'environnement](#variables-denvironnement)).

## Stack

| Domaine | Outils |
|---|---|
| Framework | **Next.js 16** (App Router), **React 19**, **TypeScript** (strict) |
| UI | Tailwind CSS 3, composants shadcn/ui (Radix), lucide-react, Framer Motion |
| État | Zustand |
| HTTP | Axios, avec rafraîchissement automatique du jeton |
| Notifications | Sonner |
| Qualité | ESLint (`eslint-config-next`), `tsc --noEmit`, Vitest + Testing Library, GitHub Actions |

## Démarrage

Prérequis : **Node.js 22+**.

```bash
npm ci
cp .env.example .env.local   # puis adapter les valeurs
npm run dev                  # http://localhost:3000
```

## Scripts

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm run start` | Sert le build de production |
| `npm run lint` | ESLint |
| `npm run typecheck` | Vérification TypeScript |
| `npm test` | Tests (Vitest) |
| `npm run test:watch` | Tests en mode watch |
| `npm run test:cov` | Tests avec couverture de code |
| `npm run check` | Lint + typecheck + tests + build (comme la CI) |

### Tests

Les tests couvrent la couche d’authentification, la partie la plus sensible du frontend :

| Fichier testé | Ce qui est vérifié |
|---|---|
| `proxy.ts` | Routes protégées, JWT expiré, absent ou invalide, redirection `?next=` |
| `lib/api.ts` | Stockage des jetons (« Se souvenir de moi »), cookie, rafraîchissement automatique sur 401 |
| `lib/auth.ts` | Appels de connexion, d’inscription et de déconnexion |
| `lib/config.ts` | Protection contre les redirections ouvertes |
| `store/authStore.ts` | État de session et messages d’erreur |
| `app/auth/login` | Formulaire, mode démo et vraie connexion |

La CI échoue si la couverture de ces fichiers passe sous les seuils de `vitest.config.mts`.

## Variables d'environnement

Modèle : [`.env.example`](./.env.example). Les variables `NEXT_PUBLIC_*` sont intégrées au code envoyé au navigateur : **n'y mettez jamais de secret**.

| Variable | Défaut | Rôle |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | — | URL de l'API SecureVault |
| `NEXT_PUBLIC_DEMO_MODE` | `true` | `false` pour que la connexion et l'inscription appellent réellement l'API |

## Architecture

```
app/
  page.tsx, features/, pricing/, docs/, changelog/, contact/   site public
  auth/        login, signup, forgot-password, reset-password,
               verify-email, oauth/callback, profile
  dashboard/   projets, utilisateurs, sessions, clés API, webhooks,
               équipe, authentification, emails, logs, facturation
  invite/      acceptation d'une invitation d'équipe
  services/    appels API par domaine (projets, équipe, webhooks...)
components/
  ui/          composants shadcn/ui utilisés par l'application
  shared/      composants transverses (logo, menu, fenêtre de démo...)
  dashboard/   navbar et sidebar du dashboard
lib/
  api.ts       client Axios : jeton Bearer, rafraîchissement sur 401
  auth.ts      connexion, inscription, déconnexion, mot de passe
  config.ts    configuration publique (API, mode démo, liens de contact)
store/         état global Zustand (auth, projets, webhooks)
proxy.ts       protection des routes /dashboard, /overview, /first_app
```

### Authentification

- Après connexion, les jetons sont stockés dans **`localStorage`** si « Se souvenir de moi » est coché, sinon dans **`sessionStorage`** (effacés à la fermeture du navigateur).
- Un cookie `accessToken` (attribut `Secure` en HTTPS) permet à [`proxy.ts`](./proxy.ts) de rediriger vers `/auth/login` avant d'afficher une page protégée. Le refresh token n'est jamais mis en cookie.
- Sur une réponse `401`, [`lib/api.ts`](./lib/api.ts) rafraîchit le jeton une seule fois, met en file d'attente les requêtes parallèles, puis les rejoue.
- Après connexion, l'utilisateur revient à la page demandée (`?next=`), uniquement s'il s'agit d'un chemin interne.
- Le callback OAuth efface immédiatement les jetons de l'URL et de l'historique du navigateur.

## SDK

```bash
npm install @vaultsecure/js
```

```typescript
import { SecureVault } from '@vaultsecure/js'

const vault = new SecureVault({
  publicKey: 'pk_votre_cle_publique',
  baseUrl: 'https://api.votre-domaine.com', // URL de votre Vault_backend (obligatoire)
})

// Email / mot de passe
await vault.signUp({ firstName, lastName, email, password })
await vault.signIn({ email, password })

// OAuth
vault.signInWithGoogle()
vault.signInWithGithub()
vault.handleOAuthCallback()

// Mot de passe oublié
await vault.forgotPassword(email)
await vault.resetPassword(token, newPassword)
```

## Contribuer

Les contributions sont les bienvenues : lisez le [guide de contribution](./CONTRIBUTING.md) et la [charte de bonne conduite](./CODE_OF_CONDUCT.md). Les changements notables sont listés dans le [CHANGELOG](./CHANGELOG.md).

Pour signaler une faille de sécurité, suivez la [politique de sécurité](./SECURITY.md) : n’ouvrez pas d’issue publique.

## Licence

[MIT](./LICENSE) © Elom AGLAN

## Contact

- **Portfolio** : https://www.aglanelom.xyz/
- **Email** : Aglanelom0@gmail.com
- **LinkedIn** : https://www.linkedin.com/in/elomaglan/
- **WhatsApp** : +228 98 80 16 67

> Le backend SecureVault (Spring Boot) est disponible séparément : contactez-moi pour y accéder.
