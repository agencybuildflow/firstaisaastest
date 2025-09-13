import { NextRequest, NextResponse } from 'next/server'
import { generateWorkflow } from '@/lib/ai-orchestrator'
import { db } from '@/lib/db'
import { events, quotas } from '@/lib/db/schema'
import { supabase } from '@/lib/supabase'
import { eq, and } from 'drizzle-orm'

export async function POST(request: NextRequest) {
  try {
    // Get user from auth header
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: { user }, error } = await supabase.auth.getUser(
      authHeader.replace('Bearer ', '')
    )
    
    if (error || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { prompt, settings } = await request.json()

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ error: 'Invalid prompt' }, { status: 400 })
    }

    // Check quota
    const today = new Date().toISOString().split('T')[0]
    const [quota] = await db.select().from(quotas)
      .where(and(
        eq(quotas.userId, user.id),
        eq(quotas.period, today)
      ))
      .limit(1)

    const dailyLimit = 3 // TODO: Get from user's plan
    const usedToday = quota?.usedGenerations || 0

    if (usedToday >= dailyLimit) {
      return NextResponse.json({ error: 'Daily quota exceeded' }, { status: 429 })
    }

    // Log event
    await db.insert(events).values({
      userId: user.id,
      type: 'generate_started',
      meta: { prompt: prompt.substring(0, 100) }
    })

    // Generate workflow
    const result = await generateWorkflow(prompt, settings)

    // Update quota
    if (quota) {
      await db.update(quotas)
        .set({ usedGenerations: usedToday + 1 })
        .where(eq(quotas.id, quota.id))
    } else {
      await db.insert(quotas).values({
        userId: user.id,
        period: today,
        usedGenerations: 1
      })
    }

    // Log success
    await db.insert(events).values({
      userId: user.id,
      type: 'generate_succeeded',
      meta: { workflowName: result.workflow.name }
    })

    return NextResponse.json(result)
  } catch (error) {
    console.error('Generate API error:', error)
    return NextResponse.json({ error: 'Generation failed' }, { status: 500 })
  }
}