import { supabase } from './supabase'
import { db } from './db'
import { users, memberships } from './db/schema'
import { eq } from 'drizzle-orm'

export async function getCurrentUser() {
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error || !user) return null

  const dbUser = await db.select().from(users).where(eq(users.email, user.email!)).limit(1)
  if (dbUser.length === 0) {
    // Create user if doesn't exist
    const [newUser] = await db.insert(users).values({
      email: user.email!,
      name: user.user_metadata?.name || user.email!.split('@')[0],
    }).returning()

    // Create free membership
    await db.insert(memberships).values({
      userId: newUser.id,
      plan: 'free',
    })

    return newUser
  }

  return dbUser[0]
}

export async function getUserMembership(userId: string) {
  const [membership] = await db.select().from(memberships).where(eq(memberships.userId, userId)).limit(1)
  return membership
}