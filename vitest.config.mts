import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["**/*.test.{ts,tsx}"],
    exclude: ["node_modules", ".next"],
    restoreMocks: true,
    coverage: {
      provider: "v8",
      // Couche d'authentification : le code le plus sensible du frontend
      include: [
        "proxy.ts",
        "lib/api.ts",
        "lib/auth.ts",
        "lib/config.ts",
        "store/authStore.ts",
        "app/auth/login/page.tsx",
      ],
      // Seuils minimums : la CI échoue si la couverture baisse
      thresholds: { statements: 85, branches: 75, functions: 80, lines: 85 },
      reporter: ["text", "lcov"],
    },
  },
})
