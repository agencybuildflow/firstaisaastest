import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'FlowMind - AI-Powered n8n Workflow Generator',
  description: 'Describe your process. Get a ready-to-import n8n workflow.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" className="dark">
      <body className="bg-bg text-text antialiased">
        {children}
      </body>
    </html>
  )
}