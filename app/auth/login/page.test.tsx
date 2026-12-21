import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { ComponentProps } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  demoMode: true,
  push: vi.fn(),
  login: vi.fn(),
}))

vi.mock("@/lib/config", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/config")>()),
  get DEMO_MODE() {
    return mocks.demoMode
  },
}))
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }) }))
vi.mock("next/image", () => ({
  default: ({ priority: _priority, ...props }: ComponentProps<"img"> & { priority?: boolean }) => <img {...props} />,
}))
vi.mock("@/store/authStore", () => ({
  useAuthStore: () => ({ login: mocks.login, isLoading: false, clearError: vi.fn() }),
}))

import LoginPage from "./page"

const fillAndSubmit = async (options: { remember?: boolean } = {}) => {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText(/email/i), "ada@example.com")
  await user.type(screen.getByLabelText(/mot de passe/i), "secret")
  if (options.remember) await user.click(screen.getByRole("checkbox", { name: /rester connecté/i }))
  await user.click(screen.getByRole("button", { name: /se connecter/i }))
}

describe("Page de connexion", () => {
  beforeEach(() => {
    mocks.demoMode = true
    mocks.push.mockReset()
    mocks.login.mockReset()
    window.history.replaceState(null, "", "/auth/login")
  })

  it("affiche le formulaire", () => {
    render(<LoginPage />)

    expect(screen.getByRole("heading", { name: "Connexion" })).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toBeRequired()
    expect(screen.getByLabelText(/mot de passe/i)).toHaveAttribute("type", "password")
    expect(screen.getByRole("link", { name: /créer un compte/i })).toHaveAttribute("href", "/auth/signup")
  })

  describe("mode démo", () => {
    it("ouvre la fenêtre de contact au lieu d'appeler l'API", async () => {
      render(<LoginPage />)

      await fillAndSubmit()

      expect(await screen.findByRole("dialog")).toHaveTextContent("Backend en déploiement")
      expect(mocks.login).not.toHaveBeenCalled()
      expect(mocks.push).not.toHaveBeenCalled()
    })

    it("la fenêtre de contact pointe vers le portfolio et WhatsApp", async () => {
      render(<LoginPage />)

      await fillAndSubmit()

      const portfolio = await screen.findByRole("link", { name: /portfolio/i })
      expect(portfolio).toHaveAttribute("href", "https://www.aglanelom.xyz/")
      expect(portfolio).toHaveAttribute("rel", expect.stringContaining("noopener"))
    })
  })

  describe("avec le backend", () => {
    beforeEach(() => {
      mocks.demoMode = false
    })

    it("connecte l'utilisateur puis ouvre le dashboard", async () => {
      mocks.login.mockResolvedValue(undefined)
      render(<LoginPage />)

      await fillAndSubmit({ remember: true })

      expect(mocks.login).toHaveBeenCalledWith({ email: "ada@example.com", password: "secret", remember: true })
      expect(mocks.push).toHaveBeenCalledWith("/dashboard")
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    })

    it("revient sur la page demandée avant la connexion", async () => {
      window.history.replaceState(null, "", "/auth/login?next=%2Fdashboard%2Fusers")
      mocks.login.mockResolvedValue(undefined)
      render(<LoginPage />)

      await fillAndSubmit()

      expect(mocks.push).toHaveBeenCalledWith("/dashboard/users")
    })

    it("ignore une redirection vers un site externe", async () => {
      window.history.replaceState(null, "", "/auth/login?next=%2F%2Fevil.com")
      mocks.login.mockResolvedValue(undefined)
      render(<LoginPage />)

      await fillAndSubmit()

      expect(mocks.push).toHaveBeenCalledWith("/dashboard")
    })

    it("reste sur la page si la connexion échoue", async () => {
      mocks.login.mockRejectedValue(new Error("401"))
      render(<LoginPage />)

      await fillAndSubmit()

      expect(mocks.login).toHaveBeenCalled()
      expect(mocks.push).not.toHaveBeenCalled()
    })

    it("« Oublié ? » mène à la réinitialisation du mot de passe", async () => {
      render(<LoginPage />)

      await userEvent.setup().click(screen.getByRole("button", { name: /oublié/i }))

      expect(mocks.push).toHaveBeenCalledWith("/auth/forgot-password")
    })
  })
})
