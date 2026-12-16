'use client'

import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'

export default function BackButton({ ariaLabel = 'Go back' }: { ariaLabel?: string }) {
  const router = useRouter()

  return (
    <button
      onClick={() => router.back()}
      className="p-2 rounded-xl text-text-muted hover:text-brand-green hover:bg-bg-secondary transition-all"
      aria-label={ariaLabel}
    >
      <ArrowLeft className="w-4 h-4" />
    </button>
  )
}
