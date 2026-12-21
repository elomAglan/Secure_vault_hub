import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("@/lib/auth", () => ({
  authApi: { login: vi.fn(), register: vi.fn(), logout: vi.fn() },
}))
vi.mock("@/lib/toast", () => ({
  appToast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}))
vi.mock("@/lib/api", () => ({ clearTokens: vi.fn() }))

import { clearTokens } from "@/lib/api"
import { authApi } from "@/lib/auth"
import { appToast } from "@/lib/toast"
import { useAuthStore } from "./authStore"

const authResponse = {
  accessToken: "access",
  refreshToken: "refresh",
  tokenType: "Bearer",
  expiresIn: 900,
  email: "ada@example.com",
  firstName: "Ada",
  lastName: "Lovelace",
  role: "USER",
}

const credentials = { email: "ada@example.com", password: "secret" }

const httpError = (status: number, message?: string) =>
  Object.assign(new Error("Request failed"), { response: { status, data: message ? { message } : {} } })

describe("useAuthStore", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuthStore.setState({ user: null, isAuthenticated: false, isLoading: false, error: null })
  })

  it("login réussi : utilisateur connecté et toast de bienvenue", async () => {
    vi.mocked(authApi.login).mockResolvedValue(authResponse)

    await useAuthStore.getState().login(credentials)

    const state = useAuthStore.getState()
    expect(state.isAuthenticated).toBe(true)
    expect(state.isLoading).toBe(false)
    expect(state.user).toEqual({ email: "ada@example.com", firstName: "Ada", lastName: "Lovelace", role: "USER" })
    expect(appToast.success).toHaveBeenCalledWith("Connexion réussie", "Bon retour, Ada.")
  })

  it("persiste l'utilisateur mais jamais les jetons", async () => {
    vi.mocked(authApi.login).mockResolvedValue(authResponse)

    await useAuthStore.getState().login(credentials)

    const persisted = localStorage.getItem("auth-storage") ?? ""
    expect(persisted).toContain("ada@example.com")
    expect(persisted).not.toContain("access")
    expect(persisted).not.toContain("refresh")
  })

  it.each([
    ["identifiants incorrects (401)", httpError(401), "Email ou mot de passe incorrect."],
    ["compte désactivé (403)", httpError(403), "Compte désactivé. Contactez l'administrateur."],
    ["message du backend", httpError(422, "Email invalide"), "Email invalide"],
    ["serveur injoignable", new Error("Network Error"), "Impossible de contacter le serveur."],
  ])("login en erreur — %s", async (_label, error, message) => {
    vi.mocked(authApi.login).mockRejectedValue(error)

    await expect(useAuthStore.getState().login(credentials)).rejects.toBe(error)

    const state = useAuthStore.getState()
    expect(state.error).toBe(message)
    expect(state.isAuthenticated).toBe(false)
    expect(state.isLoading).toBe(false)
    expect(appToast.error).toHaveBeenCalledWith("Connexion échouée", message)
  })

  it("refuse une réponse de connexion sans jetons", async () => {
    vi.mocked(authApi.login).mockResolvedValue({ ...authResponse, accessToken: "" })

    await expect(useAuthStore.getState().login(credentials)).rejects.toThrow("Réponse de connexion invalide")
    expect(useAuthStore.getState().isAuthenticated).toBe(false)
  })

  it("register réussi : utilisateur connecté", async () => {
    vi.mocked(authApi.register).mockResolvedValue(authResponse)

    await useAuthStore.getState().register({ ...credentials, firstName: "Ada", lastName: "Lovelace" })

    expect(useAuthStore.getState().isAuthenticated).toBe(true)
    expect(appToast.success).toHaveBeenCalledWith("Compte créé avec succès", "Bienvenue, Ada.")
  })

  it("register avec un email déjà utilisé affiche le message du backend", async () => {
    vi.mocked(authApi.register).mockRejectedValue(httpError(400, "Cet email est déjà utilisé"))

    await expect(
      useAuthStore.getState().register({ ...credentials, firstName: "Ada", lastName: "Lovelace" }),
    ).rejects.toBeDefined()

    expect(useAuthStore.getState().error).toBe("Cet email est déjà utilisé")
  })

  it("logout vide la session même si le backend échoue", async () => {
    useAuthStore.setState({ user: { ...authResponse }, isAuthenticated: true })
    vi.mocked(authApi.logout).mockRejectedValue(new Error("Network Error"))

    await useAuthStore.getState().logout()

    const state = useAuthStore.getState()
    expect(state.user).toBeNull()
    expect(state.isAuthenticated).toBe(false)
    expect(clearTokens).toHaveBeenCalled()
  })
})
