import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { CalendarDays, ArrowLeft, MapPin, Package, Phone, User, ShieldCheck, Sparkles } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { updateProfile } from './actions'

export const metadata: Metadata = {
  title: 'Edit Profile',
  description: 'Update your Garrison Store profile details and manage your account information.',
}

function getSearchStatus(searchParams?: { updated?: string; error?: string }) {
  if (searchParams?.updated) {
    return {
      tone: 'success',
      title: 'Profile updated',
      message: 'Your profile information has been saved successfully.',
    }
  }

  if (searchParams?.error === 'missing') {
    return {
      tone: 'error',
      title: 'Missing information',
      message: 'Please enter both your full name and phone number.',
    }
  }

  if (searchParams?.error === 'save') {
    return {
      tone: 'error',
      title: 'Could not save profile',
      message: 'Please try again in a moment.',
    }
  }

  return null
}

export default async function ProfilePage({
  searchParams,
}: {
  searchParams?: { updated?: string; error?: string }
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login?returnTo=/profile')
  }

  const [profileResult, ordersResult, addressesResult] = await Promise.all([
    supabase.from('profiles').select('id, full_name, phone, avatar_url').eq('id', user.id).single(),
    supabase.from('orders').select('*', { count: 'exact', head: true }).eq('user_id', user.id),
    supabase.from('addresses').select('id, is_default').eq('user_id', user.id),
  ])

  let profile = profileResult.data

  if (!profile) {
    const { data: newProfile } = await supabase
      .from('profiles')
      .insert({
        id: user.id,
        full_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
        phone: user.user_metadata?.phone || '',
      })
      .select()
      .single()

    if (newProfile) {
      profile = newProfile
    }
  }

  const displayName = profile?.full_name || user.user_metadata?.full_name || user.email?.split('@')[0] || 'User'
  const phoneValue = profile?.phone || user.user_metadata?.phone || ''
  const memberSince = user.created_at ? new Date(user.created_at).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'
  const orderCount = ordersResult.count ?? 0
  const addressCount = addressesResult.data?.length ?? 0
  const statusBanner = getSearchStatus(searchParams)

  return (
    <div className="container-custom py-10" id="profile-page">
      <div className="flex items-center gap-3 mb-3">
        <Link
          href="/dashboard"
          className="p-2 rounded-xl text-text-muted hover:text-brand-green hover:bg-bg-secondary transition-all"
          aria-label="Back to dashboard"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="w-10 h-10 bg-brand-green/10 rounded-xl flex items-center justify-center">
          <User className="w-5 h-5 text-brand-green" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-heading font-bold text-text-primary">Edit Profile</h1>
          <p className="text-sm text-text-muted mt-0.5">Update your name and phone number for faster checkout and support</p>
        </div>
      </div>

      {statusBanner && (
        <div
          className={`mb-6 rounded-2xl border px-4 py-3 ${statusBanner.tone === 'success'
            ? 'bg-green-50 border-green-200 text-green-800'
            : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          <p className="font-semibold text-sm">{statusBanner.title}</p>
          <p className="text-sm mt-0.5">{statusBanner.message}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-8 items-start">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
          <div className="flex items-center gap-2 mb-6">
            <Sparkles className="w-5 h-5 text-brand-gold" />
            <h2 className="font-heading font-semibold text-xl text-text-primary">Account details</h2>
          </div>

          <form action={updateProfile} className="space-y-5">
            <div>
              <label htmlFor="full_name" className="form-label">Full Name</label>
              <input
                id="full_name"
                name="full_name"
                defaultValue={displayName}
                className="form-input"
                placeholder="Enter your full name"
                autoComplete="name"
                required
              />
            </div>

            <div>
              <label htmlFor="phone" className="form-label">Phone Number</label>
              <input
                id="phone"
                name="phone"
                defaultValue={phoneValue}
                className="form-input"
                placeholder="e.g. 0336 5592277"
                autoComplete="tel"
                required
              />
              <p className="text-xs text-text-muted mt-2">We use this number for order updates and delivery coordination.</p>
            </div>

            <div>
              <label className="form-label">Email</label>
              <input
                value={user.email || '—'}
                readOnly
                className="form-input bg-bg-secondary cursor-not-allowed"
              />
              <p className="text-xs text-text-muted mt-2">Email is tied to your login and cannot be changed from this page.</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button type="submit" className="btn-primary inline-flex items-center justify-center">
                Save Changes
              </button>
              <Link href="/dashboard" className="btn-secondary inline-flex items-center justify-center text-center">
                Back to Dashboard
              </Link>
            </div>
          </form>
        </div>

        <div className="space-y-4">
          <div className="bg-brand-green text-white rounded-2xl p-6 shadow-sm">
            <p className="text-xs uppercase tracking-[0.24em] text-brand-gold mb-2">Profile summary</p>
            <h3 className="font-heading text-2xl mb-2">{displayName}</h3>
            <p className="text-white/80 text-sm leading-relaxed">Keep your account details updated so checkout, support, and delivery stay smooth.</p>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <CalendarDays className="w-5 h-5 text-brand-gold" />
              <h3 className="font-semibold text-text-primary">Account info</h3>
            </div>
            <div className="space-y-4 text-sm text-text-secondary">
              <div className="flex items-center justify-between gap-3">
                <span>Member since</span>
                <span className="font-medium text-text-primary">{memberSince}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span>Total orders</span>
                <span className="font-medium text-text-primary">{orderCount}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span>Saved addresses</span>
                <span className="font-medium text-text-primary">{addressCount}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck className="w-5 h-5 text-brand-green" />
              <h3 className="font-semibold text-text-primary">Quick actions</h3>
            </div>
            <div className="space-y-3">
              <Link href="/addresses" className="flex items-center justify-between rounded-xl bg-bg-secondary px-4 py-3 text-sm hover:bg-brand-gold/10 transition-colors">
                <span className="flex items-center gap-2"><MapPin className="w-4 h-4 text-brand-gold" /> Manage Addresses</span>
                <span className="text-text-muted">Open</span>
              </Link>
              <Link href="/orders" className="flex items-center justify-between rounded-xl bg-bg-secondary px-4 py-3 text-sm hover:bg-brand-gold/10 transition-colors">
                <span className="flex items-center gap-2"><Package className="w-4 h-4 text-brand-gold" /> View Orders</span>
                <span className="text-text-muted">Open</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
