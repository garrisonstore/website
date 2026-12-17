'use client'

import { useState, Suspense, useEffect } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Eye, EyeOff, Mail, Lock } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { resolveLoginRedirect } from '@/lib/admin-store-login'
import { useAuth } from '@/components/providers/AuthProvider'

function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const searchParams = useSearchParams()
  const supabase = createClient()
  const { user, isLoading: authLoading } = useAuth()

  const returnToParam = searchParams.get('returnTo')
  const message = searchParams.get('message')

  useEffect(() => {
    if (authLoading || !user) return
    const dest = resolveLoginRedirect(user.email, returnToParam)
    // Hard navigate to ensure server-side middleware picks up session cookies
    window.location.href = dest
  }, [authLoading, user, returnToParam])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (authError) {
        setError(authError.message)
        setLoading(false)
        return
      }

      const dest = resolveLoginRedirect(data.user?.email, returnToParam)

      // Use window.location.href for a hard navigation to ensure
      // server-side middleware picks up the new session cookies.
      // router.push can silently fail if the middleware redirects
      // the request before the client-side state updates.
      window.location.href = dest
    } catch {
      setLoading(false)
      setError('Something went wrong. Please try again.')
    }
  }

  // Always show the login form — never block the whole page on auth check
  if (!authLoading && user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-text-muted text-sm">Redirecting...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4" id="login-page">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center">
            <span className="text-4xl font-heading font-bold text-brand-green">Garrison</span>
            <span className="text-4xl font-heading font-bold text-brand-gold">Store</span>
          </Link>
          <h1 className="text-2xl font-heading font-semibold text-text-primary mt-4">
            Welcome back
          </h1>
          <p className="text-text-muted mt-2">Sign in to your account</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-8 border border-gray-100">
          {message && (
            <div className="bg-green-50 text-green-700 p-3 rounded-lg text-sm mb-4">
              {message}
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="form-label" htmlFor="login-email">Email</label>
              <div className="relative">
                <input
                  id="login-email"
                  type="email"
                  className="form-input input-with-icon"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="form-label !mb-0" htmlFor="login-password">Password</label>
                <Link href="/forgot-password" className="text-xs text-brand-green hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  className="form-input input-with-icon input-with-icon-right"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
                  tabIndex={-1}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 mt-2"
              id="login-submit-btn"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="text-center text-sm text-text-muted mt-6">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="text-brand-green font-semibold hover:underline">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <LoginForm />
    </Suspense>
  )
}
