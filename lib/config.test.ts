import { describe, expect, it } from "vitest"
import { safeRedirectPath } from "./config"

describe("safeRedirectPath", () => {
  it.each([
    ["/dashboard/users", "/dashboard/users"],
    ["/overview?tab=keys", "/overview?tab=keys"],
    ["/", "/"],
  ])("garde le chemin interne %s", (input, expected) => {
    expect(safeRedirectPath(input)).toBe(expected)
  })

  it.each([
    ["URL absolue", "https://evil.com"],
    ["URL relative au protocole", "//evil.com"],
    ["antislash", "/\\evil.com"],
    ["javascript:", "javascript:alert(1)"],
    ["chemin relatif", "dashboard"],
    ["chaîne vide", ""],
    ["null", null],
    ["undefined", undefined],
  ])("refuse %s et renvoie vers le dashboard", (_label, input) => {
    expect(safeRedirectPath(input)).toBe("/dashboard")
  })

  it("accepte une page de repli personnalisée", () => {
    expect(safeRedirectPath("https://evil.com", "/first_app")).toBe("/first_app")
  })
})
