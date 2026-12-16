import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { MapPin, ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import type { Address } from '@/types'
import AddressCard from '@/components/account/AddressCard'
import AddAddressToggle from '@/components/account/AddAddressToggle'

export const metadata: Metadata = { title: 'Saved Addresses — Garrison Store' }

export default async function AddressesPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login?returnTo=/addresses')

  const { data, error } = await supabase
    .from('addresses')
    .select('id, full_name, phone, province, city, area, building, colony, full_address, label, is_default')
    .eq('user_id', user.id)
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) console.error('Addresses fetch error:', error)

  const addresses = (data ?? []) as Address[]

  return (
    <div className="container-custom py-10" id="addresses-page">
      {/* Back + header */}
      <div className="flex items-center gap-3 mb-2">
        <Link
          href="/dashboard"
          className="p-2 rounded-xl text-text-muted hover:text-brand-green hover:bg-bg-secondary transition-all"
          aria-label="Back to dashboard"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="w-10 h-10 bg-brand-gold/10 rounded-xl flex items-center justify-center">
          <MapPin className="w-5 h-5 text-brand-gold" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-heading font-bold text-text-primary">
            Saved Addresses
          </h1>
          <p className="text-sm text-text-muted mt-0.5">
            {addresses.length} {addresses.length === 1 ? 'address' : 'addresses'} saved
          </p>
        </div>
      </div>

      <div className="mt-8 max-w-3xl space-y-8">
        {/* Address grid */}
        {addresses.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <AddressCard
                key={addr.id}
                address={addr}
                totalAddresses={addresses.length}
              />
            ))}
          </div>
        )}

        {addresses.length === 0 && (
          <div className="text-center py-16 px-4">
            <div className="w-20 h-20 rounded-full bg-brand-gold/10 flex items-center justify-center mx-auto mb-5">
              <MapPin className="w-10 h-10 text-brand-gold/40" strokeWidth={1.5} />
            </div>
            <h2 className="text-xl font-heading font-semibold text-text-primary mb-2">
              No saved addresses
            </h2>
            <p className="text-text-secondary text-sm mb-6">
              Add an address below and it will auto-fill during checkout.
            </p>
          </div>
        )}

        {/* Add new address */}
        <div>
          <AddAddressToggle totalAddresses={addresses.length} />
        </div>
      </div>
    </div>
  )
}
