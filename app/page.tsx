'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { AuthModal } from '@/components/auth-modal'
import { Check } from 'lucide-react'

export default function HomePage() {
  const [prompt, setPrompt] = useState('')
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [cachedPrompt, setCachedPrompt] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setCachedPrompt(prompt)
    setShowAuthModal(true)
  }

  return (
    <>
      <div className="min-h-screen flex flex-col">
        {/* Header */}
        <header className="px-6 py-4 border-b border-muted/20">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="text-xl font-semibold">FlowMind</div>
            <Button
              variant="ghost"
              onClick={() => setShowAuthModal(true)}
            >
              Se connecter
            </Button>
          </div>
        </header>

        {/* Hero */}
        <main className="flex-1 flex items-center justify-center px-6 py-20">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl font-normal mb-6 leading-tight">
              Décrivez votre process.
              <br />
              Obtenez un workflow n8n prêt à importer.
            </h1>
            
            <p className="text-xl text-muted mb-12 leading-relaxed">
              De l'idée à l'automatisation en quelques minutes.
            </p>

            <form onSubmit={handleSubmit} className="mb-16">
              <div className="relative max-w-2xl mx-auto">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Décrivez le workflow que vous voulez automatiser..."
                  className="w-full h-32 px-6 py-4 bg-transparent border border-muted/20 rounded-lg text-lg resize-none focus:outline-none focus:ring-2 focus:ring-accent placeholder:text-muted/60"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault()
                      handleSubmit(e)
                    }
                  }}
                />
                <div className="absolute bottom-4 right-4">
                  <Button type="submit" disabled={!prompt.trim()}>
                    Commencer
                  </Button>
                </div>
              </div>
            </form>

            {/* Value Props */}
            <div className="grid md:grid-cols-3 gap-8 mb-20">
              <div className="text-center">
                <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Check className="w-6 h-6 text-accent" />
                </div>
                <h3 className="text-lg mb-2">IA spécialisée n8n</h3>
                <p className="text-muted">Génération de workflows valides et optimisés</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Check className="w-6 h-6 text-accent" />
                </div>
                <h3 className="text-lg mb-2">Import direct</h3>
                <p className="text-muted">Fichier JSON prêt à importer dans n8n</p>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center mx-auto mb-4">
                  <Check className="w-6 h-6 text-accent" />
                </div>
                <h3 className="text-lg mb-2">Templates & historique</h3>
                <p className="text-muted">Sauvegardez et réutilisez vos workflows</p>
              </div>
            </div>

            {/* Pricing Preview */}
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              <div className="p-6 bg-muted/5 rounded-lg border border-muted/20">
                <h3 className="text-lg mb-2">Free</h3>
                <div className="text-2xl font-semibold mb-4">0€</div>
                <ul className="text-sm text-muted space-y-2">
                  <li>3 générations/jour</li>
                  <li>Export JSON</li>
                </ul>
              </div>
              <div className="p-6 bg-accent/10 rounded-lg border border-accent/30">
                <h3 className="text-lg mb-2">Plus</h3>
                <div className="text-2xl font-semibold mb-4">12€<span className="text-sm text-muted">/mois</span></div>
                <ul className="text-sm text-muted space-y-2">
                  <li>25/jour</li>
                  <li>Modèles enregistrés</li>
                  <li>Historique</li>
                </ul>
              </div>
              <div className="p-6 bg-muted/5 rounded-lg border border-muted/20">
                <h3 className="text-lg mb-2">Pro</h3>
                <div className="text-2xl font-semibold mb-4">39€<span className="text-sm text-muted">/mois</span></div>
                <ul className="text-sm text-muted space-y-2">
                  <li>200/jour</li>
                  <li>Composants privés</li>
                  <li>API & équipes</li>
                </ul>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="px-6 py-8 border-t border-muted/20">
          <div className="max-w-6xl mx-auto flex items-center justify-between text-sm text-muted">
            <div>© 2025 FlowMind</div>
            <div className="flex space-x-6">
              <a href="/legal/privacy" className="hover:text-text">Confidentialité</a>
              <a href="/legal/terms" className="hover:text-text">CGU</a>
              <a href="/status" className="hover:text-text">Status</a>
            </div>
          </div>
        </footer>
      </div>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        cachedPrompt={cachedPrompt}
      />
    </>
  )
}