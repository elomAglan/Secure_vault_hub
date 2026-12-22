/**
 * Configuration publique de l'application (variables NEXT_PUBLIC_*).
 * Ces valeurs sont intégrées au bundle client : n'y mettez jamais de secret.
 */

/** URL de l'API SecureVault (backend Spring Boot). */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? ""

/**
 * URL affichée dans les exemples de code de la documentation : l'API réellement
 * configurée, ou un exemple explicite à remplacer.
 */
export const SDK_BASE_URL = API_URL || "https://api.votre-domaine.com"

/**
 * Mode démo : le backend n'est pas branché. Les formulaires de connexion et
 * d'inscription affichent une fenêtre de contact au lieu d'appeler l'API.
 * Activé par défaut ; mettre NEXT_PUBLIC_DEMO_MODE=false pour utiliser l'API.
 */
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== "false"

export const CONTACT = {
  email: "aglanelom00@gmail.com",
  portfolioUrl: "https://www.aglanelom.xyz/",
  whatsappUrl: `https://wa.me/22898801667?text=${encodeURIComponent(
    "Bonjour, je viens de voir SecureVault et je veux plus d'informations",
  )}`,
} as const

/**
 * Chemin de redirection sûr après connexion : uniquement un chemin interne
 * ("/dashboard/..."), jamais une URL externe ("//evil.com", "https://...").
 */
export const safeRedirectPath = (value: string | null | undefined, fallback = "/dashboard") => {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback
  }
  return value
}
