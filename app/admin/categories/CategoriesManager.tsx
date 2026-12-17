'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { CategoryTable } from './CategoryTable'
import { CategoryForm } from './CategoryForm'

export function CategoriesManager({ categories }: { categories: any[] }) {
  const [showForm, setShowForm] = useState(false)
  const [editingCategory, setEditingCategory] = useState<any | null>(null)

  const handleAddClick = () => {
    setEditingCategory(null)
    setShowForm(true)
  }

  const handleEdit = (category: any) => {
    setEditingCategory(category)
    setShowForm(true)
  }

  const handleClose = () => {
    setShowForm(false)
    setEditingCategory(null)
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-text-primary">Categories</h1>
          <p className="text-text-secondary mt-1">Manage your product categories.</p>
        </div>
        <button
          type="button"
          onClick={handleAddClick}
          className="btn-primary flex items-center gap-2 px-4 py-2.5 text-sm font-medium shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      {showForm ? (
        <CategoryForm
          key={editingCategory?.id || 'new'}
          initialCategory={editingCategory}
          onCancel={handleClose}
          onSuccess={handleClose}
        />
      ) : (
        <CategoryTable categories={categories} onEdit={handleEdit} />
      )}
    </div>
  )
}
