'use client'

import { useEffect, Suspense, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import { saveTokens } from '@/lib/api'
import { Loader2 } from 'lucide-react'

function OAuthCallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const hasHandled = useRef(false)

  useEffect(() => {
    if (hasHandled.current) return
    hasHandled.current = true

    const accessToken = searchParams.get('accessToken')
    const refreshToken = searchParams.get('refreshToken')
    const email = searchParams.get('email')
    const firstName = searchParams.get('firstName') ?? ''
    const lastName = searchParams.get('lastName') ?? ''
    const error = searchParams.get('error')

    // Les jetons arrivent dans l'URL : on les retire tout de suite de la barre
    // d'adresse et de l'historique (sinon ils restent visibles et réutilisables).
    window.history.replaceState(null, '', window.location.pathname)

    if (error || !accessToken || !refreshToken || !email) {
      router.replace('/auth/login?error=oauth_failed')
      return
    }

    saveTokens(accessToken, refreshToken, true)

    useAuthStore.setState({
      user: { email, firstName, lastName, role: 'USER' },
      isAuthenticated: true,
    })

    router.replace('/dashboard')
  }, [searchParams, router])

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="text-center space-y-4">
        <Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" />
        <p className="text-foreground/60">Connexion en cours...</p>
      </div>
    </div>
  )
}

export default function OAuthCallbackPage() {
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <OAuthCallbackContent />
    </Suspense>
  )
}