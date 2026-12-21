import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Le texte de l'interface est en français : les apostrophes dans le JSX
      // sont voulues, les échapper (&apos;) nuit à la lisibilité.
      "react/no-unescaped-entities": "off",
      // Dette existante, signalée sans bloquer : à typer progressivement.
      "@typescript-eslint/no-explicit-any": "warn",
      // Chargement de données dans useEffect (setLoading...) : schéma classique,
      // signalé pour migration future (React Query / Server Components).
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/immutability": "warn",
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", caughtErrors: "none" },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
