'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2, Pencil } from 'lucide-react'
import { CategoryDeleteButton } from './CategoryDeleteButton'
import Image from 'next/image'

export function CategoryTable({
  categories,
  onEdit,
}: {
  categories: any[]
  onEdit?: (category: any) => void
}) {


  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[500px]">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left py-3 px-6 text-xs font-medium text-text-muted uppercase tracking-wider w-16">Image</th>
              <th className="text-left py-3 px-6 text-xs font-medium text-text-muted uppercase tracking-wider">Name / Slug</th>
              <th className="text-left py-3 px-6 text-xs font-medium text-text-muted uppercase tracking-wider">Order</th>
              <th className="text-right py-3 px-6 text-xs font-medium text-text-muted uppercase tracking-wider w-20">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {categories.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-text-secondary">
                  No categories found.
                </td>
              </tr>
            ) : (
              categories.map((cat: any) => (
                <tr key={cat.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-6">
                    {cat.image_url ? (
                      cat.image_url.match(/\.(mp4|webm|ogg|mov)$/i) ? (
                        <video src={cat.image_url} className="w-10 h-10 rounded-lg object-cover bg-gray-100" muted playsInline />
                      ) : (
                        <div className="relative w-10 h-10 rounded-lg overflow-hidden bg-gray-100">
                          <Image src={cat.image_url} alt={cat.name} fill sizes="40px" className="object-cover" />
                        </div>
                      )
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-xs text-gray-400">No Img</div>
                    )}
                  </td>
                  <td className="py-4 px-6 text-sm">
                    <div className="font-semibold text-text-primary">{cat.name}</div>
                    <div className="text-xs text-text-muted mt-1">{cat.slug}</div>
                  </td>
                  <td className="py-4 px-6 text-sm text-text-secondary">
                    {cat.sort_order}
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="inline-flex items-center gap-2">
                      {onEdit && (
                        <button
                          type="button"
                          onClick={() => onEdit(cat)}
                          className="p-1.5 text-text-secondary hover:text-brand-green hover:bg-gray-100 rounded-lg transition-colors"
                          title={`Edit ${cat.name}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      )}
                      <CategoryDeleteButton categoryId={cat.id} categoryName={cat.name} />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
