# Politique de sécurité

SecureVault est un produit d'authentification : la sécurité est notre priorité.

## Versions supportées

| Version | Supportée ? |
|---------|-------------|
| `main` | ✅ Oui |
| Autres branches | ❌ Non |

## Signaler une vulnérabilité

Merci de ne **pas** ouvrir d'issue publique pour une vulnérabilité.

Utilisez l'onglet **Security**, puis **Advisories** et **Report a vulnerability** de GitHub, ou écrivez à **[Aglanelom0@gmail.com](mailto:Aglanelom0@gmail.com)**.

Incluez dans votre rapport :

- une description de la vulnérabilité ;
- les étapes pour la reproduire ;
- l'impact potentiel (jetons exposés, accès non autorisé au dashboard, etc.) ;
- une proposition de correctif si vous en avez une.

Nous accusons réception sous **72 heures** et vous tenons informé de l'avancement du correctif.

## Mesures déjà en place (frontend)

- Jetons en `localStorage` uniquement si « Se souvenir de moi » est coché, sinon en `sessionStorage`.
- Refresh token jamais mis en cookie ; cookie `accessToken` en `Secure` sur HTTPS.
- Jetons OAuth retirés de l'URL et de l'historique dès le callback.
- Redirection après connexion limitée aux chemins internes (pas de redirection ouverte).
- Routes du dashboard protégées côté serveur par `proxy.ts`.
- En-têtes de sécurité : `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`.
- Aucun secret dans le code ni dans les variables `NEXT_PUBLIC_*` ; `.env` exclu du dépôt.
- Mises à jour de dépendances suivies par Dependabot.

> La validation des jetons, des permissions et des données relève du backend : le frontend ne fait que refléter ses décisions.
