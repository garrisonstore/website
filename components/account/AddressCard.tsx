'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { MapPin, Star, Pencil, Trash2, Loader2 } from 'lucide-react'
import AddAddressForm from './AddAddressForm'
import type { Address } from '@/types'

interface Props {
  address: Address
  totalAddresses: number
}

export default function AddressCard({ address, totalAddresses }: Props) {
  const router = useRouter()
  const [deleting, setDeleting] = useState(false)
  const [settingDefault, setSettingDefault] = useState(false)
  const [editing, setEditing] = useState(false)

  const handleDelete = async () => {
    if (!confirm('Delete this address?')) return
    setDeleting(true)

    const supabase = createClient()
    const { error } = await supabase.from('addresses').delete().eq('id', address.id)

    if (error) {
      console.error('Delete address error:', error)
      alert('Failed to delete address. Please try again.')
    } else {
      router.refresh()
    }
    setDeleting(false)
  }

  const handleSetDefault = async () => {
    setSettingDefault(true)
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return

    // Remove default from all addresses
    await supabase.from('addresses').update({ is_default: false }).eq('user_id', user.id)
    // Set this one as default
    const { error } = await supabase
      .from('addresses')
      .update({ is_default: true })
      .eq('id', address.id)

    if (error) {
      console.error('Set default error:', error)
    } else {
      router.refresh()
    }
    setSettingDefault(false)
  }

  if (editing) {
    return (
      <div className="sm:col-span-2 w-full">
        <AddAddressForm
          totalAddresses={totalAddresses}
          onClose={() => setEditing(false)}
          editAddress={{
            id: address.id,
            full_name: address.full_name,
            phone: address.phone,
            province: address.province,
            city: address.city,
            area: address.area,
            building: address.building,
            colony: address.colony,
            full_address: address.full_address,
            label: address.label,
            is_default: address.is_default,
          }}
        />
      </div>
    )
  }

  return (
    <div
      className={`relative bg-white rounded-2xl border shadow-sm overflow-hidden transition-all ${address.is_default ? 'border-brand-green ring-1 ring-brand-green/20' : 'border-gray-100'
        }`}
      id={`address-card-${address.id}`}
    >
      {/* Default badge */}
      {address.is_default && (
        <div className="absolute top-3 right-3">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-1 bg-brand-green/10 text-brand-green rounded-full">
            <Star className="w-2.5 h-2.5 fill-brand-green" />
            Default
          </span>
        </div>
      )}

      <div className="p-5">
        {/* Type label */}
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-lg bg-bg-secondary flex items-center justify-center">
            <MapPin className="w-4 h-4 text-brand-gold" />
          </div>
          <span className="text-sm font-semibold text-text-primary">
            {address.label === 'OFFICE' ? '🏢 Office' : '🏠 Home'}
          </span>
        </div>

        {/* Address details */}
        <div className="text-sm text-text-secondary space-y-0.5">
          <p className="font-medium text-text-primary">{address.full_name}</p>
          <p>{address.phone}</p>
          {address.building && <p>{address.building}</p>}
          {[address.area, address.colony].filter(Boolean).join(', ') && (
            <p>{[address.area, address.colony].filter(Boolean).join(', ')}</p>
          )}
          <p>{[address.city, address.province].filter(Boolean).join(', ')}</p>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
          {!address.is_default && (
            <button
              onClick={handleSetDefault}
              disabled={settingDefault}
              className="flex items-center gap-1.5 text-xs text-brand-green hover:underline font-medium disabled:opacity-60 transition-opacity"
              id={`set-default-${address.id}`}
            >
              {settingDefault ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Star className="w-3 h-3" />
              )}
              Set as default
            </button>
          )}
          <button
            onClick={() => setEditing(true)}
            className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-brand-green font-medium transition-colors ml-auto"
            id={`edit-address-${address.id}`}
          >
            <Pencil className="w-3 h-3" />
            Edit
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 font-medium transition-colors disabled:opacity-60"
            id={`delete-address-${address.id}`}
          >
            {deleting ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Trash2 className="w-3 h-3" />
            )}
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}
