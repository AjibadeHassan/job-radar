'use client'

import { useState, Suspense } from 'react'
import { signIn } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Logo } from '@/components/gigforme/logo'
import { ArrowRight, AlertCircle } from 'lucide-react'
import { useSearchParams } from 'next/navigation'

export default function SignInPage() {
  return (
    <Suspense fallback={<SignInFallback />}>
      <SignInContent />
    </Suspense>
  )
}

function SignInFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="flex items-center gap-3">
        <Logo size={32} animated />
        <span className="text-sm text-muted-foreground">Loading…</span>
      </div>
    </div>
  )
}

function SignInContent() {
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/'
  const error = searchParams.get('error')
  const [loading, setLoading] = useState(false)

  const handleGoogleSignIn = async () => {
    setLoading(true)
    await signIn('google', { callbackUrl })
  }

  const errorMessage = error ? getErrorMessage(error) : null

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-center gap-3">
          <Logo size={40} animated />
          <div>
            <h1 className="text-xl font-bold tracking-tight">GigForMe</h1>
            <p className="text-xs text-muted-foreground">opportunities that fit you</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Sign in to GigForMe</CardTitle>
            <CardDescription>Continue with your Google account to start matching</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {errorMessage && (
              <div className="rounded-md border border-rose-500/30 bg-rose-500/5 p-3 text-sm flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-rose-500 mt-0.5 flex-shrink-0" />
                <div className="space-y-1">
                  <p className="font-medium text-rose-700 dark:text-rose-400">Sign-in failed</p>
                  <p className="text-xs text-muted-foreground">{errorMessage}</p>
                </div>
              </div>
            )}

            <Button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full h-11 gap-2"
              size="lg"
            >
              {!loading && (
                <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              )}
              {loading ? 'Redirecting to Google…' : 'Continue with Google'}
              {!loading && <ArrowRight className="h-4 w-4" />}
            </Button>

            <p className="text-xs text-muted-foreground text-center leading-relaxed">
              By signing in, you agree to GigForMe&apos;s terms. We use your email to identify your account
              and your name to personalize job matches. We never post to your Google account.
            </p>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          Don&apos;t have a Google account?{' '}
          <a href="https://accounts.google.com/signup" target="_blank" rel="noopener noreferrer" className="underline hover:text-foreground">
            Create one free
          </a>
        </p>
      </div>
    </div>
  )
}

function getErrorMessage(error: string): string {
  const messages: Record<string, string> = {
    OAuthSignin: 'Could not start Google OAuth flow. Check that GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are set on Vercel.',
    OAuthCallback: 'Google rejected the OAuth callback. Most common cause: redirect URI not configured in Google Cloud Console. Add https://gigforme.vercel.app/api/auth/callback/google to Authorized redirect URIs.',
    OAuthCreateAccount: 'Could not create your GigForMe account from Google data. Try again, or contact support.',
    EmailCreateAccount: 'Could not create account from email.',
    Callback: 'OAuth callback failed. Check that the redirect URI in Google Cloud Console exactly matches https://gigforme.vercel.app/api/auth/callback/google (no trailing slash).',
    AccessDenied: 'You denied access during Google sign-in, or your email is not on the OAuth consent screen test users list.',
    Configuration: 'Server configuration error. AUTH_SECRET is missing or invalid on Vercel.',
    Default: 'Unknown sign-in error. Try again, or contact support if it persists.',
  }
  return messages[error] || messages.Default
}
