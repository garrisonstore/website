'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Mail, Lock, User, Phone } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export default function SignupPage() {
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', password: '', confirm: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const router = useRouter()
  const supabase = createClient()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!form.full_name.trim()) errs.full_name = 'Name is required'
    if (!form.email) errs.email = 'Email is required'
    if (form.password.length < 8) errs.password = 'Password must be at least 8 characters'
    if (form.password !== form.confirm) errs.confirm = 'Passwords do not match'
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setErrors({})
    setLoading(true)

    const signUpPromise = supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          full_name: form.full_name,
          phone: form.phone,
        },
      },
    })

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Sign up request timed out. Please check your internet connection and try again.')), 15000)
    )

    try {
      const { data, error } = await Promise.race([signUpPromise, timeoutPromise])

      if (error) {
        setErrors({ form: error.message })
        setLoading(false)
        return
      }

      if (data.user && data.user.identities && data.user.identities.length === 0) {
        setErrors({ form: 'This email is already registered.' })
        setLoading(false)
        return
      }

      // If email confirmation is disabled, user is immediately signed in
      if (data.session) {
        router.refresh()
        router.push('/')
      } else {
        // Email confirmation is enabled — tell the user to check their inbox
        router.push('/login?message=Check your email to confirm your account')
      }
    } catch (err: any) {
      setErrors({ form: err.message || 'Something went wrong. Please try again.' })
      setLoading(false)
    }
  }

  const update = (k: string, v: string) => {
    setForm(f => ({ ...f, [k]: v }))
    if (errors[k]) setErrors(e => ({ ...e, [k]: '' }))
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4" id="signup-page">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center">
            <span className="text-4xl font-heading font-bold text-brand-green">Garrison</span>
            <span className="text-4xl font-heading font-bold text-brand-gold">Store</span>
          </Link>
          <h1 className="text-2xl font-heading font-semibold text-text-primary mt-4">Create Account</h1>
          <p className="text-text-muted mt-2">Join thousands of happy customers</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-8 border border-gray-100">
          {errors.form && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="form-label" htmlFor="signup-name">Full Name *</label>
              <div className="relative">
                <input id="signup-name" type="text" className="form-input input-with-icon" placeholder="Ahmed Ali" value={form.full_name} onChange={(e) => update('full_name', e.target.value)} />
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              </div>
              {errors.full_name && <p className="form-error">{errors.full_name}</p>}
            </div>

            <div>
              <label className="form-label" htmlFor="signup-email">Email *</label>
              <div className="relative">
                <input id="signup-email" type="email" className="form-input input-with-icon" placeholder="you@example.com" value={form.email} onChange={(e) => update('email', e.target.value)} />
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              </div>
              {errors.email && <p className="form-error">{errors.email}</p>}
            </div>

            <div>
              <label className="form-label" htmlFor="signup-phone">Phone (optional)</label>
              <div className="relative">
                <input id="signup-phone" type="tel" className="form-input input-with-icon" placeholder="03XXXXXXXXX" value={form.phone} onChange={(e) => update('phone', e.target.value)} maxLength={11} />
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              </div>
            </div>

            <div>
              <label className="form-label" htmlFor="signup-password">Password *</label>
              <div className="relative">
                <input id="signup-password" type={showPass ? 'text' : 'password'} className="form-input input-with-icon input-with-icon-right" placeholder="Min 8 characters" value={form.password} onChange={(e) => update('password', e.target.value)} />
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted" tabIndex={-1}>
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="form-error">{errors.password}</p>}
            </div>

            <div>
              <label className="form-label" htmlFor="signup-confirm">Confirm Password *</label>
              <div className="relative">
                <input id="signup-confirm" type="password" className="form-input input-with-icon" placeholder="Repeat password" value={form.confirm} onChange={(e) => update('confirm', e.target.value)} />
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
              </div>
              {errors.confirm && <p className="form-error">{errors.confirm}</p>}
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 mt-2" id="signup-submit-btn">
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-text-muted mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-brand-green font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
