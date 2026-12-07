// Auth.js / NextAuth v4 config — Google OAuth with Prisma adapter
// Reuses the User/Account/Session models from our Prisma schema.
import NextAuth, { type NextAuthOptions } from 'next-auth'
import GoogleProvider from 'next-auth/providers/google'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { db } from './db'

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(db),
  session: {
    strategy: 'database', // Use the Session table — needed for serverless
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: 'consent',
          access_type: 'offline',
          response_type: 'code',
        },
      },
    }),
  ],
  callbacks: {
    async session({ session, user }) {
      // Attach the user id to the session so API routes can read it
      if (session.user) {
        session.user.id = user.id
      }
      return session
    },
    // NOTE: We intentionally do NOT create UserPreferences in the signIn
    // callback. The PrismaAdapter creates the User row inside a transaction,
    // and our signIn callback runs before that transaction commits — so the
    // foreign key constraint on UserPreferences.userId fails.
    //
    // Instead, UserPreferences is created lazily via getOrCreateUserPreferences()
    // (see src/lib/user.ts) the first time the user visits the dashboard or
    // onboarding wizard. This is more robust and avoids the FK violation.
  },
  pages: {
    signIn: '/auth/signin',
  },
  secret: process.env.AUTH_SECRET,
}

export default NextAuth(authOptions)
