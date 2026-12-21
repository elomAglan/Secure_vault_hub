import { AxiosError } from "axios"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("./api", () => ({
  default: { post: vi.fn() },
  saveTokens: vi.fn(),
  clearTokens: vi.fn(),
}))

import api, { clearTokens, saveTokens } from "./api"
import { authApi } from "./auth"

const post = vi.mocked(api.post)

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

const httpError = (status: number) =>
  new AxiosError("error", "ERR_BAD_REQUEST", undefined, null, {
    data: {},
    status,
    statusText: "",
    headers: {},
    config: {} as never,
  })

describe("authApi", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("login n'envoie pas « remember » au backend et enregistre les jetons", async () => {
    post.mockResolvedValue({ data: authResponse })

    const result = await authApi.login({ email: "ada@example.com", password: "secret", remember: true })

    expect(post).toHaveBeenCalledWith("/api/auth/login", { email: "ada@example.com", password: "secret" })
    expect(saveTokens).toHaveBeenCalledWith("access", "refresh", true)
    expect(result).toEqual(authResponse)
  })

  it("login sans « remember » enregistre une session temporaire", async () => {
    post.mockResolvedValue({ data: authResponse })

    await authApi.login({ email: "ada@example.com", password: "secret" })

    expect(saveTokens).toHaveBeenCalledWith("access", "refresh", false)
  })

  it("register enregistre les jetons du nouveau compte", async () => {
    post.mockResolvedValue({ data: authResponse })

    await authApi.register({ firstName: "Ada", lastName: "Lovelace", email: "ada@example.com", password: "secret" })

    expect(post).toHaveBeenCalledWith("/api/auth/register", {
      firstName: "Ada",
      lastName: "Lovelace",
      email: "ada@example.com",
      password: "secret",
    })
    expect(saveTokens).toHaveBeenCalledWith("access", "refresh", false)
  })

  it("n'enregistre aucun jeton si la connexion échoue", async () => {
    post.mockRejectedValue(httpError(401))

    await expect(authApi.login({ email: "ada@example.com", password: "faux" })).rejects.toBeDefined()
    expect(saveTokens).not.toHaveBeenCalled()
  })

  it("logout efface les jetons locaux", async () => {
    post.mockResolvedValue({ data: {} })

    await authApi.logout()

    expect(post).toHaveBeenCalledWith("/api/auth/logout")
    expect(clearTokens).toHaveBeenCalled()
  })

  it.each([401, 403])("logout réussit localement même si le serveur répond %i", async (status) => {
    post.mockRejectedValue(httpError(status))

    await expect(authApi.logout()).resolves.toBeUndefined()
    expect(clearTokens).toHaveBeenCalled()
  })

  it("logout efface les jetons même en cas d'erreur serveur", async () => {
    post.mockRejectedValue(httpError(500))

    await expect(authApi.logout()).rejects.toBeDefined()
    expect(clearTokens).toHaveBeenCalled()
  })

  it("forgotPassword et resetPassword appellent les bons endpoints", async () => {
    post.mockResolvedValue({ data: {} })

    await authApi.forgotPassword("ada@example.com")
    await authApi.resetPassword("token-1", "NouveauMotDePasse1!")

    expect(post).toHaveBeenNthCalledWith(1, "/api/auth/password/forgot", { email: "ada@example.com" })
    expect(post).toHaveBeenNthCalledWith(2, "/api/auth/password/reset", {
      token: "token-1",
      newPassword: "NouveauMotDePasse1!",
    })
  })
})
