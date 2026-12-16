'use client'

import { useState, useEffect } from 'react'
import { Plus } from 'lucide-react'
import AddAddressForm from './AddAddressForm'

interface Props {
  totalAddresses: number
}

export default function AddAddressToggle({ totalAddresses }: Props) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => window.scrollTo({ top: 0, behavior: 'instant' }), 50)
    return () => clearTimeout(t)
  }, [])

  if (open) {
    return <AddAddressForm totalAddresses={totalAddresses} onClose={() => setOpen(false)} />
  }

  return (
    <button
      onClick={() => setOpen(true)}
      id="add-address-btn"
      className="flex items-center gap-2 btn-secondary py-3 px-5 text-sm font-semibold"
    >
      <Plus className="w-4 h-4" />
      Add New Address
    </button>
  )
}
