import OpenAI from 'openai'
import { z } from 'zod'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

const WorkflowResponseSchema = z.object({
  workflow: z.object({
    id: z.string(),
    name: z.string(),
    nodes: z.array(z.any()),
    connections: z.object({}).passthrough(),
    settings: z.object({}).passthrough().optional(),
  }),
  secrets: z.array(z.string()),
  notes: z.string(),
  lint: z.array(z.object({
    level: z.enum(['warn', 'error']),
    message: z.string(),
  })),
})

const SYSTEM_PROMPT = `You are an n8n workflow architect. Given a user prompt, produce a valid n8n workflow JSON with nodes, connections, and credentials placeholders. 

Strictly follow n8n schema. Prefer standard nodes (Webhook/Cron/HTTP/IF/Switch/Set/Function/Slack/Notion/Gmail/Airtable/OpenAI/Delay). Add retries for external calls, sensible timeouts, and explicit output mappings. 

Never invent real credentials; use UPPER_CASE placeholders like NOTION_TOKEN, SLACK_BOT_TOKEN.

Return valid JSON in this exact format:
{
  "workflow": {
    "id": "unique-id",
    "name": "Workflow Name",
    "nodes": [...],
    "connections": {...},
    "settings": {}
  },
  "secrets": ["NOTION_TOKEN", "SLACK_BOT_TOKEN"],
  "notes": "Brief explanation of assumptions",
  "lint": [{"level": "warn", "message": "Optional warnings"}]
}

If validation fails, repair and re-emit. Focus on practical, working workflows.`

const FEW_SHOT_EXAMPLES = [
  {
    user: "Quand un formulaire arrive sur mon site, créer une page Notion et alerter Slack.",
    assistant: JSON.stringify({
      workflow: {
        id: "form-to-notion-slack",
        name: "Form to Notion + Slack Alert",
        nodes: [
          {
            id: "webhook",
            name: "Form Webhook",
            type: "n8n-nodes-base.webhook",
            typeVersion: 1,
            position: [250, 300],
            parameters: {
              httpMethod: "POST",
              path: "form-submit",
            }
          },
          {
            id: "notion",
            name: "Create Notion Page",
            type: "n8n-nodes-base.notion",
            typeVersion: 2,
            position: [450, 300],
            parameters: {
              operation: "create",
              resource: "page",
              databaseId: "{{ $('webhook').first().json.database_id }}",
              title: "{{ $('webhook').first().json.name }}",
              properties: {
                Email: "{{ $('webhook').first().json.email }}",
                Message: "{{ $('webhook').first().json.message }}"
              }
            },
            credentials: {
              notionApi: {
                id: "notion-creds",
                name: "NOTION_TOKEN"
              }
            }
          },
          {
            id: "slack",
            name: "Slack Alert",
            type: "n8n-nodes-base.slack",
            typeVersion: 1,
            position: [650, 300],
            parameters: {
              operation: "post",
              resource: "message",
              channel: "#ops",
              text: "New form submission from {{ $('webhook').first().json.name }}: {{ $('webhook').first().json.email }}"
            },
            credentials: {
              slackApi: {
                id: "slack-creds",
                name: "SLACK_BOT_TOKEN"
              }
            }
          }
        ],
        connections: {
          webhook: {
            main: [
              [{ node: "notion", type: "main", index: 0 }]
            ]
          },
          notion: {
            main: [
              [{ node: "slack", type: "main", index: 0 }]
            ]
          }
        }
      },
      secrets: ["NOTION_TOKEN", "SLACK_BOT_TOKEN"],
      notes: "Assumes form sends name, email, message fields. Configure Slack channel #ops.",
      lint: []
    })
  }
]

export async function generateWorkflow(prompt: string, options: any = {}) {
  try {
    const messages: any[] = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...FEW_SHOT_EXAMPLES.flatMap(example => [
        { role: 'user', content: example.user },
        { role: 'assistant', content: example.assistant }
      ]),
      { role: 'user', content: prompt }
    ]

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages,
      temperature: 0.3,
      max_tokens: 2000,
    })

    const responseText = completion.choices[0]?.message?.content
    if (!responseText) throw new Error('No response from AI')

    let parsedResponse
    try {
      parsedResponse = JSON.parse(responseText)
    } catch {
      throw new Error('Invalid JSON response from AI')
    }

    const validatedResponse = WorkflowResponseSchema.parse(parsedResponse)
    return validatedResponse
  } catch (error) {
    console.error('AI Orchestrator error:', error)
    throw new Error('Failed to generate workflow')
  }
}