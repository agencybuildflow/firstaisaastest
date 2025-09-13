'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { generateWorkflow } from '@/lib/ai-orchestrator'
import { Button } from '@/components/ui/button'
import { 
  Download, 
  Settings, 
  Play, 
  CheckCircle, 
  AlertCircle,
  Loader2
} from 'lucide-react'

export default function AppPage() {
  const searchParams = useSearchParams()
  const [user, setUser] = useState<any>(null)
  const [prompt, setPrompt] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [workflow, setWorkflow] = useState<any>(null)
  const [activeTab, setActiveTab] = useState<'preview' | 'json'>('preview')
  const [settings, setSettings] = useState({
    triggerType: 'webhook',
    services: ['webhook', 'http'],
  })

  useEffect(() => {
    // Get user and cached prompt
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        window.location.href = '/'
        return
      }
      setUser(user)
    }

    getUser()

    // Get cached prompt from URL
    const cachedPrompt = searchParams?.get('prompt')
    if (cachedPrompt) {
      setPrompt(decodeURIComponent(cachedPrompt))
    }
  }, [searchParams])

  const handleGenerate = async () => {
    if (!prompt.trim()) return

    setIsGenerating(true)
    try {
      const result = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, settings }),
      })

      if (!result.ok) {
        throw new Error('Generation failed')
      }

      const data = await result.json()
      setWorkflow(data)
      setActiveTab('preview')
    } catch (error) {
      console.error('Generation error:', error)
      alert('Erreur lors de la génération. Veuillez réessayer.')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDownload = () => {
    if (!workflow?.workflow) return

    const blob = new Blob([JSON.stringify(workflow.workflow, null, 2)], {
      type: 'application/json'
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${workflow.workflow.name || 'workflow'}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  if (!user) return <div>Loading...</div>

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <div className="w-64 bg-muted/5 border-r border-muted/20 p-6">
        <div className="mb-8">
          <h1 className="text-xl font-semibold">FlowMind</h1>
        </div>

        <nav className="space-y-2 mb-8">
          <a href="/app" className="block px-3 py-2 bg-accent/10 text-accent rounded-lg">
            Nouveau Workflow
          </a>
          <a href="/app/workflows" className="block px-3 py-2 text-muted hover:text-text rounded-lg">
            Mes Workflows
          </a>
          <a href="/app/templates" className="block px-3 py-2 text-muted hover:text-text rounded-lg">
            Templates
          </a>
          <a href="/app/components" className="block px-3 py-2 text-muted hover:text-text rounded-lg">
            Composants
          </a>
          <a href="/app/api" className="block px-3 py-2 text-muted hover:text-text rounded-lg">
            API
          </a>
        </nav>

        <div className="border-t border-muted/20 pt-4">
          <div className="text-sm text-muted mb-2">{user.email}</div>
          <div className="text-xs text-muted mb-4">Plan: Free (2/3 générations)</div>
          <Button variant="ghost" onClick={handleLogout} className="w-full text-left justify-start">
            Déconnexion
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <div className="h-16 border-b border-muted/20 flex items-center justify-between px-6">
          <h2 className="text-lg font-medium">Composer</h2>
          <div className="flex items-center space-x-4">
            <Button variant="outline" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Paramètres
            </Button>
          </div>
        </div>

        <div className="flex-1 flex">
          {/* Left Panel - Input */}
          <div className="w-1/2 border-r border-muted/20 flex flex-col">
            <div className="p-6 border-b border-muted/20">
              <h3 className="font-medium mb-4">Décrivez votre workflow</h3>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ex: Quand je reçois un email avec 'urgent', créer une tâche Notion et envoyer une notification Slack..."
                className="w-full h-40 p-4 bg-transparent border border-muted/20 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <div className="p-6 border-b border-muted/20">
              <h4 className="font-medium mb-4">Paramètres</h4>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Type de déclencheur</label>
                  <select
                    value={settings.triggerType}
                    onChange={(e) => setSettings(prev => ({ ...prev, triggerType: e.target.value }))}
                    className="w-full p-2 bg-transparent border border-muted/20 rounded focus:outline-none focus:ring-2 focus:ring-accent"
                  >
                    <option value="webhook">Webhook</option>
                    <option value="cron">Cron/Planifié</option>
                    <option value="manual">Manuel</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Services suggérés</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['Gmail', 'Slack', 'Notion', 'HTTP', 'OpenAI', 'Airtable'].map(service => (
                      <label key={service} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={settings.services.includes(service.toLowerCase())}
                          onChange={(e) => {
                            const service_lower = service.toLowerCase()
                            setSettings(prev => ({
                              ...prev,
                              services: e.target.checked
                                ? [...prev.services, service_lower]
                                : prev.services.filter(s => s !== service_lower)
                            }))
                          }}
                          className="mr-2"
                        />
                        <span className="text-sm">{service}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6">
              <Button
                onClick={handleGenerate}
                disabled={!prompt.trim() || isGenerating}
                className="w-full"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Génération...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Générer le workflow
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Right Panel - Preview */}
          <div className="w-1/2 flex flex-col">
            {workflow ? (
              <>
                <div className="border-b border-muted/20 flex items-center justify-between p-4">
                  <div className="flex space-x-4">
                    <button
                      onClick={() => setActiveTab('preview')}
                      className={`px-3 py-1 rounded ${
                        activeTab === 'preview' ? 'bg-accent text-bg' : 'text-muted hover:text-text'
                      }`}
                    >
                      Aperçu
                    </button>
                    <button
                      onClick={() => setActiveTab('json')}
                      className={`px-3 py-1 rounded ${
                        activeTab === 'json' ? 'bg-accent text-bg' : 'text-muted hover:text-text'
                      }`}
                    >
                      JSON
                    </button>
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm">
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Valider
                    </Button>
                    <Button onClick={handleDownload} size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Télécharger
                    </Button>
                  </div>
                </div>

                <div className="flex-1 p-6">
                  {activeTab === 'preview' ? (
                    <div className="space-y-6">
                      <div>
                        <h4 className="font-medium mb-2">{workflow.workflow.name}</h4>
                        <p className="text-sm text-muted">{workflow.notes}</p>
                      </div>

                      <div>
                        <h5 className="font-medium mb-2">Nœuds ({workflow.workflow.nodes.length})</h5>
                        <div className="space-y-2">
                          {workflow.workflow.nodes.map((node: any, index: number) => (
                            <div key={node.id} className="p-3 bg-muted/5 rounded border border-muted/20">
                              <div className="font-medium text-sm">{node.name}</div>
                              <div className="text-xs text-muted">{node.type}</div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {workflow.secrets.length > 0 && (
                        <div>
                          <h5 className="font-medium mb-2">Secrets requis</h5>
                          <div className="space-y-1">
                            {workflow.secrets.map((secret: string) => (
                              <div key={secret} className="text-sm font-mono bg-muted/5 px-2 py-1 rounded">
                                {secret}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {workflow.lint.length > 0 && (
                        <div>
                          <h5 className="font-medium mb-2">Avertissements</h5>
                          <div className="space-y-2">
                            {workflow.lint.map((item: any, index: number) => (
                              <div key={index} className="flex items-start p-2 bg-orange-50 dark:bg-orange-950/20 rounded">
                                <AlertCircle className="w-4 h-4 text-orange-500 mt-0.5 mr-2 flex-shrink-0" />
                                <span className="text-sm">{item.message}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="h-full">
                      <pre className="h-full overflow-auto p-4 bg-muted/5 rounded text-xs font-mono">
                        {JSON.stringify(workflow.workflow, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted">
                <div className="text-center">
                  <div className="text-4xl mb-4">⚡</div>
                  <p>Votre workflow apparaîtra ici après génération</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}