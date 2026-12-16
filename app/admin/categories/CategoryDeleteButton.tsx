'use client'

import { useState, useTransition } from 'react'
import { Trash2, AlertTriangle } from 'lucide-react'
import { deleteCategory } from './actions'
import { createPortal } from 'react-dom'
import { useEffect, useState as useReactState } from 'react'
import { useRouter } from 'next/navigation'

export function CategoryDeleteButton({ categoryId, categoryName }: { categoryId: string, categoryName: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [mounted, setMounted] = useReactState(false)
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
        title="Delete category"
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
              <h3 className="text-lg font-semibold text-text-primary">Delete Category</h3>
            </div>
            
            <p className="text-text-secondary text-sm mb-6 break-words [overflow-wrap:anywhere]">
              Are you sure you want to delete <span className="font-semibold text-text-primary">{categoryName}</span>? 
              Products in this category will be uncategorized.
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
                    try {
                      await deleteCategory(categoryId)
                      setIsOpen(false)
                      router.refresh()
                    } catch (err: any) {
                      alert(err.message || 'Failed to delete category')
                    }
                  })
                }}
                disabled={isPending}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {isPending && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                {isPending ? 'Deleting...' : 'Delete Category'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  )
}
