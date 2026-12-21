// @vitest-environment node
import { NextRequest } from "next/server"
import { describe, expect, it } from "vitest"
import { proxy } from "./proxy"
import { inSeconds, makeJwt } from "./tests/helpers"

const request = (path: string, accessToken?: string) =>
  new NextRequest(new URL(path, "https://securevault.test"), {
    headers: accessToken ? { cookie: `accessToken=${accessToken}` } : {},
  })

const location = (response: Response) => response.headers.get("location")

const validToken = makeJwt({ sub: "1", exp: inSeconds(3600) })

describe("proxy (protection des routes)", () => {
  it.each(["/dashboard", "/dashboard/users", "/overview", "/first_app", "/auth/profile"])(
    "redirige %s vers la connexion sans session",
    (path) => {
      const response = proxy(request(path))

      expect(response.status).toBe(307)
      expect(location(response)).toBe(`https://securevault.test/auth/login?next=${encodeURIComponent(path)}`)
    },
  )

  it.each([
    ["un cookie qui n'est pas un JWT", "abc"],
    ["la valeur « undefined »", "undefined"],
    ["un JWT expiré", makeJwt({ exp: inSeconds(-60) })],
    ["un JWT sans expiration", makeJwt({ sub: "1" })],
    ["un JWT au payload illisible", "header.%%%.signature"],
  ])("refuse %s", (_label, token) => {
    const response = proxy(request("/dashboard", token))

    expect(response.status).toBe(307)
    expect(location(response)).toContain("/auth/login")
  })

  it("laisse passer une session valide", () => {
    const response = proxy(request("/dashboard/users", validToken))

    expect(location(response)).toBeNull()
    expect(response.headers.get("x-middleware-next")).toBe("1")
  })

  it.each(["/auth/login", "/auth/signup"])("renvoie un utilisateur connecté de %s vers le dashboard", (path) => {
    const response = proxy(request(path, validToken))

    expect(location(response)).toBe("https://securevault.test/dashboard")
  })

  it.each(["/", "/pricing", "/docs", "/auth/login", "/dashboards-publics"])(
    "laisse %s public sans session",
    (path) => {
      const response = proxy(request(path))

      expect(location(response)).toBeNull()
    },
  )
})
