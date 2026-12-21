## Description

Décrivez brièvement les changements et leur raison.

## Type de changement

- [ ] Correction de bug (`fix`)
- [ ] Nouvelle fonctionnalité (`feat`)
- [ ] Refactorisation (`refactor`)
- [ ] Performance (`perf`)
- [ ] Documentation (`docs`)
- [ ] CI / maintenance (`ci`, `chore`)

## Vérifications

- [ ] `npm run lint` : aucune erreur
- [ ] `npm run typecheck` : aucune erreur
- [ ] `npm test` : tous les tests passent (et nouveaux tests si la logique change)
- [ ] `npm run build` : build de production réussi
- [ ] Testé dans le navigateur (pages concernées, mobile compris)

## Checklist

- [ ] Pas de secret dans le code ni dans une variable `NEXT_PUBLIC_*`
- [ ] Jetons manipulés uniquement via `saveTokens` / `clearTokens`
- [ ] Composants existants (`components/ui`, `components/shared`) réutilisés
- [ ] Aucune dépendance inutile ajoutée
- [ ] README / CHANGELOG mis à jour si nécessaire

## Captures d'écran

Pour tout changement visuel, ajoutez un avant / après.
