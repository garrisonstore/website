'use client'

import { useState, useTransition } from 'react'
import { Trash2, AlertTriangle } from 'lucide-react'
import { deleteProduct } from '../actions'
import { createPortal } from 'react-dom'
import { useEffect, useState as useReactState } from 'react'

export function ProductDeleteButton({ productId, productName }: { productId: string, productName: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [mounted, setMounted] = useReactState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="inline-flex p-2 text-text-secondary hover:text-red-600 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow transition-all"
        title="Delete Product"
      >
        <Trash2 className="w-4 h-4" />
      </button>

      {isOpen && mounted && createPortal(
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 bg-black/50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl animate-fade-in-up">
            <div className="flex items-center gap-3 text-red-600 mb-4">
              <div className="p-2 bg-red-50 rounded-full">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-semibold text-text-primary">Delete Product</h3>
            </div>
            
            <p className="text-text-secondary text-sm mb-6 break-words [overflow-wrap:anywhere]">
              Are you sure you want to delete <span className="font-semibold text-text-primary">{productName}</span>? 
              This action cannot be undone.
            </p>

            <div className="flex items-center justify-end gap-3">
              <button 
                onClick={() => setIsOpen(false)}
                disabled={isPending}
                className="px-4 py-2 text-sm font-medium text-text-secondary hover:text-text-primary transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  startTransition(async () => {
                    await deleteProduct(productId)
                    setIsOpen(false)
                  })
                }}
                disabled={isPending}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {isPending && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                {isPending ? 'Deleting...' : 'Delete Product'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
