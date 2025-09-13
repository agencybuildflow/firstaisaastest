# FlowMind - AI-Powered n8n Workflow Generator

Transform natural language descriptions into ready-to-import n8n workflows.

## Features

- 🤖 AI-powered workflow generation
- 📥 Direct n8n JSON export
- 💾 Template saving & version history (Plus/Pro)
- 🔑 API access (Pro)
- 👥 Team collaboration (Pro)

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Drizzle ORM
- **Database**: PostgreSQL (Neon/Supabase)
- **Auth**: Supabase Auth
- **Billing**: Stripe
- **AI**: OpenAI GPT-4

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- Supabase account
- Stripe account
- OpenAI API key

### Environment Setup

1. Copy `.env.example` to `.env.local`
2. Fill in all required environment variables

### Installation

```bash
npm install
npm run db:generate
npm run db:migrate
npm run db:seed
npm run dev
```

### Deployment

1. **Database**: Set up Neon or Supabase Postgres
2. **Auth**: Configure Supabase Auth with Google OAuth
3. **Billing**: Set up Stripe products and webhooks
4. **Deploy**: Deploy to Vercel

```bash
vercel --env-file=.env.local
```

### Stripe Setup

1. Create products in Stripe Dashboard:
   - Plus Plan: €12/month
   - Pro Plan: €39/month
2. Set up webhook endpoint: `https://yourdomain.com/api/webhooks/stripe`
3. Add webhook events: `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`

## API Reference

### POST /api/generate

Generate n8n workflow from natural language prompt.

**Headers:**
```
Authorization: Bearer <supabase_jwt_token>
Content-Type: application/json
```

**Body:**
```json
{
  "prompt": "When I receive an email, create a Notion page and notify Slack",
  "settings": {
    "triggerType": "webhook",
    "services": ["email", "notion", "slack"]
  }
}
```

**Response:**
```json
{
  "workflow": { /* n8n workflow JSON */ },
  "secrets": ["NOTION_TOKEN", "SLACK_BOT_TOKEN"],
  "notes": "Configuration notes",
  "lint": []
}
```

## Project Structure

```
├── app/                 # Next.js app directory
│   ├── api/            # API routes
│   ├── app/            # Main application pages
│   └── globals.css     # Global styles
├── components/         # React components
│   └── ui/            # UI components
├── lib/               # Utilities
│   ├── db/           # Database schema & config
│   ├── ai-orchestrator.ts
│   ├── auth.ts
│   └── stripe.ts
└── scripts/          # Database scripts
```

## License

MIT# firstaisaastest
# firstaisaastest
# firstaisaastest
# firstaisaastest
# firstaisaastest
# firstaisaastest
# firstaisaastest
# firstaisaastest
