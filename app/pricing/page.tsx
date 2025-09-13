'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { AuthModal } from '@/components/auth-modal'
import { Check } from 'lucide-react'

export default function PricingPage() {
  const [isYearly, setIsYearly] = useState(false)
  const [showAuthModal, setShowAuthModal] = useState(false)

  const plans = [
    {
      name: 'Free',
      price: 0,
      yearlyPrice: 0,
      features: [
        '3 générations par jour',
        'Export JSON',
        'Support communautaire'
      ]
    },
    {
      name: 'Plus',
      price: 12,
      yearlyPrice: 10,
      popular: true,
      features: [
        '25 générations par jour',
        'Sauvegarde de modèles',
        'Historique (10 dernières versions)',
        'File d\'attente prioritaire',
        'Support par email'
      ]
    },
    {
      name: 'Pro',
      price: 39,
      yearlyPrice: 32,
      features: [
        '200 générations par jour',
        'Bibliothèque de composants privés',
        '3 sièges équipe',
        'Accès API',
        'Historique illimité',
        'Support prioritaire'
      ]
    }
  ]

  return (
    <>
      <div className="min-h-screen">
        {/* Header */}
        <header className="px-6 py-4 border-b border-muted/20">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <a href="/" className="text-xl font-semibold">FlowMind</a>
            <Button
              variant="ghost"
              onClick={() => setShowAuthModal(true)}
            >
              Se connecter
            </Button>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-6 py-20">
          <div className="text-center mb-16">
            <h1 className="text-4xl font-normal mb-4">
              Choisissez votre plan
            </h1>
            <p className="text-xl text-muted mb-8">
              Commencez gratuitement, évoluez selon vos besoins
            </p>

            {/* Toggle */}
            <div className="inline-flex items-center bg-muted/10 rounded-lg p-1">
              <button
                onClick={() => setIsYearly(false)}
                className={`px-6 py-2 rounded-md text-sm transition-colors ${
                  !isYearly ? 'bg-accent text-bg' : 'text-muted hover:text-text'
                }`}
              >
                Mensuel
              </button>
              <button
                onClick={() => setIsYearly(true)}
                className={`px-6 py-2 rounded-md text-sm transition-colors ${
                  isYearly ? 'bg-accent text-bg' : 'text-muted hover:text-text'
                }`}
              >
                Annuel
                <span className="ml-2 text-xs bg-success text-white px-2 py-1 rounded-full">
                  2 mois offerts
                </span>
              </button>
            </div>
          </div>

          {/* Plans */}
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {plans.map((plan, index) => (
              <div
                key={plan.name}
                className={`p-8 rounded-lg border relative ${
                  plan.popular
                    ? 'border-accent bg-accent/5'
                    : 'border-muted/20 bg-muted/5'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-bg px-4 py-1 rounded-full text-sm font-medium">
                    Populaire
                  </div>
                )}

                <div className="text-center mb-8">
                  <h3 className="text-xl font-semibold mb-4">{plan.name}</h3>
                  <div className="mb-4">
                    <span className="text-4xl font-bold">
                      {isYearly ? plan.yearlyPrice : plan.price}€
                    </span>
                    {plan.price > 0 && (
                      <span className="text-muted">/mois</span>
                    )}
                  </div>
                  {isYearly && plan.price > 0 && (
                    <div className="text-sm text-muted">
                      {plan.price * 12}€ → {plan.yearlyPrice * 12}€ /an
                    </div>
                  )}
                </div>

                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start">
                      <Check className="w-5 h-5 text-accent mt-0.5 mr-3 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  onClick={() => setShowAuthModal(true)}
                  variant={plan.popular ? 'default' : 'outline'}
                  className="w-full"
                >
                  {plan.price === 0 ? 'Commencer gratuitement' : 'Choisir ce plan'}
                </Button>
              </div>
            ))}
          </div>

          <div className="text-center mt-16 text-muted">
            <p className="mb-4">Toutes les formules incluent :</p>
            <div className="flex flex-wrap justify-center gap-8 text-sm">
              <span>✓ Workflows n8n valides</span>
              <span>✓ Export JSON instantané</span>
              <span>✓ Interface intuitive</span>
              <span>✓ Mises à jour régulières</span>
            </div>
          </div>
        </main>
      </div>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </>
  )
}