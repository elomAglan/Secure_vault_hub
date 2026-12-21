import axios, { AxiosError, type AxiosAdapter, type InternalAxiosRequestConfig } from "axios"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import api, { clearTokens, saveTokens } from "./api"

const ok = (config: InternalAxiosRequestConfig, data: unknown = {}) =>
  Promise.resolve({ data, status: 200, statusText: "OK", headers: {}, config })

const unauthorized = (config: InternalAxiosRequestConfig) =>
  Promise.reject(
    new AxiosError("Unauthorized", "ERR_BAD_REQUEST", config, null, {
      data: {},
      status: 401,
      statusText: "Unauthorized",
      headers: {},
      config,
    }),
  )

describe("saveTokens / clearTokens", () => {
  it("« Se souvenir de moi » : localStorage + cookie de 30 jours", () => {
    const cookieSpy = vi.spyOn(document, "cookie", "set")
    saveTokens("access-1", "refresh-1", true)

    expect(localStorage.getItem("accessToken")).toBe("access-1")
    expect(localStorage.getItem("refreshToken")).toBe("refresh-1")
    expect(sessionStorage.getItem("accessToken")).toBeNull()
    expect(cookieSpy).toHaveBeenLastCalledWith(expect.stringContaining("Max-Age=2592000"))
  })

  it("sans « Se souvenir de moi » : sessionStorage + cookie de session", () => {
    const cookieSpy = vi.spyOn(document, "cookie", "set")
    saveTokens("access-1", "refresh-1", false)

    expect(sessionStorage.getItem("accessToken")).toBe("access-1")
    expect(localStorage.getItem("accessToken")).toBeNull()
    expect(cookieSpy).toHaveBeenLastCalledWith(expect.not.stringContaining("Max-Age"))
  })

  it("ne laisse jamais de jeton dans l'autre stockage", () => {
    saveTokens("old", "old-refresh", true)
    saveTokens("new", "new-refresh", false)

    expect(localStorage.getItem("accessToken")).toBeNull()
    expect(localStorage.getItem("refreshToken")).toBeNull()
    expect(sessionStorage.getItem("accessToken")).toBe("new")
  })

  it("met l'access token en cookie, jamais le refresh token", () => {
    saveTokens("access-1", "refresh-1", true)

    expect(document.cookie).toContain("accessToken=access-1")
    expect(document.cookie).not.toContain("refresh-1")
  })

  it("clearTokens vide les deux stockages et le cookie", () => {
    saveTokens("access-1", "refresh-1", true)
    clearTokens()

    expect(localStorage.getItem("accessToken")).toBeNull()
    expect(localStorage.getItem("refreshToken")).toBeNull()
    expect(document.cookie).not.toContain("accessToken=")
  })
})

describe("intercepteurs axios", () => {
  let adapter: ReturnType<typeof vi.fn<AxiosAdapter>>

  beforeEach(() => {
    adapter = vi.fn<AxiosAdapter>()
    api.defaults.adapter = adapter
  })

  afterEach(() => {
    clearTokens()
  })

  it("ajoute le header Authorization quand un jeton existe", async () => {
    saveTokens("access-1", "refresh-1", false)
    adapter.mockImplementation((config) => ok(config))

    await api.get("/api/projects")

    expect(adapter.mock.calls[0][0].headers.Authorization).toBe("Bearer access-1")
  })

  it("n'ajoute pas de header Authorization sans jeton", async () => {
    adapter.mockImplementation((config) => ok(config))

    await api.get("/api/projects")

    expect(adapter.mock.calls[0][0].headers.Authorization).toBeUndefined()
  })

  it("rafraîchit la session sur une 401 puis rejoue la requête", async () => {
    saveTokens("expired", "refresh-1", true)
    const refresh = vi
      .spyOn(axios, "post")
      .mockResolvedValue({ data: { accessToken: "fresh", refreshToken: "refresh-2" } })
    adapter
      .mockImplementationOnce((config) => unauthorized(config))
      .mockImplementationOnce((config) => ok(config, { projects: [] }))

    const response = await api.get("/api/projects")

    expect(refresh).toHaveBeenCalledWith(
      expect.stringContaining("/api/auth/refresh"),
      { refreshToken: "refresh-1" },
      expect.anything(),
    )
    expect(adapter.mock.calls[1][0].headers.Authorization).toBe("Bearer fresh")
    expect(response.data).toEqual({ projects: [] })
    // La préférence « Se souvenir de moi » est conservée
    expect(localStorage.getItem("accessToken")).toBe("fresh")
    expect(localStorage.getItem("refreshToken")).toBe("refresh-2")
  })

  it("une seule requête de rafraîchissement pour plusieurs 401 simultanées", async () => {
    saveTokens("expired", "refresh-1", false)
    let release!: (value: unknown) => void
    const refresh = vi.spyOn(axios, "post").mockReturnValue(
      new Promise((resolve) => {
        release = resolve
      }),
    )
    adapter.mockImplementation((config) =>
      config.headers.Authorization === "Bearer fresh" ? ok(config, config.url) : unauthorized(config),
    )

    const requests = Promise.all([api.get("/a"), api.get("/b")])
    await vi.waitFor(() => expect(refresh).toHaveBeenCalled())
    await new Promise((resolve) => setTimeout(resolve, 0))
    release({ data: { accessToken: "fresh" } })
    const [a, b] = await requests

    expect(refresh).toHaveBeenCalledTimes(1)
    expect(a.data).toBe("/a")
    expect(b.data).toBe("/b")
  })

  it("déconnecte localement si le rafraîchissement échoue", async () => {
    saveTokens("expired", "refresh-1", false)
    vi.spyOn(axios, "post").mockRejectedValue(new Error("refresh refusé"))
    adapter.mockImplementation((config) => unauthorized(config))

    await expect(api.get("/api/projects")).rejects.toThrow("refresh refusé")
    expect(sessionStorage.getItem("accessToken")).toBeNull()
    expect(sessionStorage.getItem("refreshToken")).toBeNull()
  })

  it("ne tente pas de rafraîchir sans refresh token", async () => {
    const refresh = vi.spyOn(axios, "post")
    adapter.mockImplementation((config) => unauthorized(config))

    await expect(api.get("/api/projects")).rejects.toMatchObject({ response: { status: 401 } })
    expect(refresh).not.toHaveBeenCalled()
  })

  it.each(["/api/auth/login", "/api/auth/register", "/api/auth/refresh"])(
    "ne rafraîchit jamais sur %s",
    async (url) => {
      saveTokens("expired", "refresh-1", false)
      const refresh = vi.spyOn(axios, "post")
      adapter.mockImplementation((config) => unauthorized(config))

      await expect(api.post(url)).rejects.toMatchObject({ response: { status: 401 } })
      expect(refresh).not.toHaveBeenCalled()
    },
  )

  it("laisse passer les erreurs autres que 401 sans toucher à la session", async () => {
    saveTokens("access-1", "refresh-1", false)
    adapter.mockImplementation((config) =>
      Promise.reject(
        new AxiosError("Server error", "ERR_BAD_RESPONSE", config, null, {
          data: {},
          status: 500,
          statusText: "Server error",
          headers: {},
          config,
        }),
      ),
    )

    await expect(api.get("/api/projects")).rejects.toMatchObject({ response: { status: 500 } })
    expect(sessionStorage.getItem("accessToken")).toBe("access-1")
  })
})
