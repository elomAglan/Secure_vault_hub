import "@testing-library/jest-dom/vitest"
import { cleanup } from "@testing-library/react"
import { afterEach } from "vitest"

// jsdom n'implémente pas ResizeObserver, utilisé par les composants Radix
if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
}

afterEach(() => {
  cleanup()
  if (typeof window !== "undefined") {
    localStorage.clear()
    sessionStorage.clear()
    document.cookie.split(";").forEach((c) => {
      const name = c.split("=")[0].trim()
      if (name) document.cookie = `${name}=; Path=/; Max-Age=0`
    })
  }
})
