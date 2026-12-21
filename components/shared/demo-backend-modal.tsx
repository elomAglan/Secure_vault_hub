'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { ExternalLink, MessageCircle } from 'lucide-react'
import { CONTACT } from '@/lib/config'

interface DemoBackendModalProps {
  open: boolean
  onClose: () => void
}

/**
 * Affichée en mode démo (NEXT_PUBLIC_DEMO_MODE) à la place de l'appel API
 * de connexion / inscription : le backend n'est pas encore déployé.
 */
export function DemoBackendModal({ open, onClose }: DemoBackendModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="demo-modal-title"
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-[2rem] border border-slate-100 bg-white p-8 text-center shadow-2xl"
          >
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-50">
              <MessageCircle className="h-8 w-8 text-green-600" />
            </div>

            <h3 id="demo-modal-title" className="mb-2 text-2xl font-bold text-slate-900">
              Backend en déploiement
            </h3>

            <p className="mb-8 leading-relaxed text-slate-500">
              Cette démo montre uniquement l&apos;interface utilisateur. Le backend est
              actuellement en cours de déploiement.
            </p>

            <div className="space-y-3">
              <a
                href={CONTACT.portfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-4 font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
              >
                Voir mon portfolio
                <ExternalLink size={18} />
              </a>

              <a
                href={CONTACT.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-green-500 py-4 font-semibold text-white shadow-lg shadow-green-200 transition hover:bg-green-600"
              >
                Contacter sur WhatsApp
                <MessageCircle size={18} />
              </a>

              <button
                type="button"
                onClick={onClose}
                className="pt-2 text-sm font-medium text-slate-400 hover:text-slate-600"
              >
                Fermer
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
