import { db } from '../lib/db'
import { workflows, users, memberships } from '../lib/db/schema'

const seedData = [
  {
    name: 'Form to Slack Notification',
    json: {
      id: 'form-slack-template',
      name: 'Form to Slack Notification',
      nodes: [
        {
          id: 'webhook',
          name: 'Form Webhook',
          type: 'n8n-nodes-base.webhook',
          typeVersion: 1,
          position: [250, 300],
          parameters: {
            httpMethod: 'POST',
            path: 'form-submit'
          }
        },
        {
          id: 'slack',
          name: 'Send Slack Message',
          type: 'n8n-nodes-base.slack',
          typeVersion: 1,
          position: [450, 300],
          parameters: {
            operation: 'post',
            resource: 'message',
            channel: '#notifications',
            text: 'New form submission: {{ $json.name }} ({{ $json.email }})'
          }
        }
      ],
      connections: {
        webhook: {
          main: [
            [{ node: 'slack', type: 'main', index: 0 }]
          ]
        }
      }
    }
  }
]

async function seed() {
  try {
    console.log('Seeding database...')
    
    // Create a demo user if needed
    const [demoUser] = await db.insert(users).values({
      email: 'demo@flowmind.com',
      name: 'Demo User'
    }).returning()

    await db.insert(memberships).values({
      userId: demoUser.id,
      plan: 'free'
    })

    // Insert template workflows
    for (const template of seedData) {
      await db.insert(workflows).values({
        ownerId: demoUser.id,
        name: template.name,
        json: template.json
      })
    }

    console.log('Seed completed!')
  } catch (error) {
    console.error('Seed error:', error)
  }
}

seed()