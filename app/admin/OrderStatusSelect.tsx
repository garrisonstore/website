'use client'

import { useTransition } from 'react'
import { updateOrderStatus } from './actions'

const STATUSES = ['pending', 'processing', 'confirmed', 'shipped', 'delivered', 'cancelled']

export function OrderStatusSelect({ orderId, currentStatus }: { orderId: string, currentStatus: string }) {
  const [isPending, startTransition] = useTransition()

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-orange-100 text-orange-800'
      case 'confirmed': return 'bg-blue-100 text-blue-800'
      case 'processing': return 'bg-indigo-100 text-indigo-800'
      case 'shipped': return 'bg-purple-100 text-purple-800'
      case 'delivered': return 'bg-green-100 text-green-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <select
      disabled={isPending}
      value={currentStatus}
      onChange={(e) => {
        startTransition(() => {
          updateOrderStatus(orderId, e.target.value)
        })
      }}
      className={`text-xs font-semibold rounded-full px-3 py-1 border-none cursor-pointer appearance-none outline-none ${getStatusColor(currentStatus)} ${isPending ? 'opacity-50' : ''}`}
    >
      {STATUSES.map(s => (
        <option key={s} value={s} className="bg-white text-text-primary">
          {s.charAt(0).toUpperCase() + s.slice(1)}
        </option>
      ))}
    </select>
  )
}
