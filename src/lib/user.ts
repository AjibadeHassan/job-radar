// Lazy helpers for user-related records.
// Avoids the FK violation that happens when we try to create UserPreferences
// inside the NextAuth signIn callback (before the User row transaction commits).

import { db } from './db'

/**
 * Get the user's UserPreferences row, creating it if it doesn't exist yet.
 * Idempotent — safe to call on every request. First call after sign-in
 * creates the row with defaults from the Prisma schema.
 */
export async function getOrCreateUserPreferences(userId: string) {
  const existing = await db.userPreferences.findUnique({
    where: { userId },
  })
  if (existing) return existing

  try {
    return await db.userPreferences.create({
      data: { userId },
    })
  } catch (e: any) {
    // Race condition: another request created it between our findUnique and create.
    // Re-fetch and return.
    if (e.code === 'P2002') {
      return (await db.userPreferences.findUnique({ where: { userId } }))!
    }
    throw e
  }
}

/**
 * Get the user's Profile row, returning null if not yet created (onboarding not complete).
 */
export async function getProfile(userId: string) {
  return db.profile.findUnique({
    where: { userId },
  })
}

/**
 * Check whether the user has completed onboarding (resume uploaded + profile created).
 */
export async function isOnboardingComplete(userId: string): Promise<boolean> {
  const profile = await db.profile.findUnique({ where: { userId } })
  return !!profile
}
