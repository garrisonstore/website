'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Upload, X, ImageIcon, Link2 } from 'lucide-react'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/client'
import { createCategory, updateCategory } from './actions'
import { ImageUpload } from '@/components/admin/ImageUpload'

interface CategoryFormProps {
  initialCategory?: any | null
  onCancel?: () => void
  onSuccess?: () => void
}

export function CategoryForm({ initialCategory, onCancel, onSuccess }: CategoryFormProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadMode, setUploadMode] = useState<'upload' | 'url'>('upload')
  const [imagePreview, setImagePreview] = useState<string | null>(initialCategory?.image_url || null)

  const [formData, setFormData] = useState({
    name: initialCategory?.name || '',
    slug: initialCategory?.slug || '',
    description: initialCategory?.description || '',
    image_url: initialCategory?.image_url || '',
    sort_order: initialCategory?.sort_order ?? 0,
  })

  const generateSlug = (name: string) =>
    name
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => {
      const newData = { ...prev, [name]: value }
      if (name === 'name') {
        newData.slug = generateSlug(value)
      }
      return newData
    })
  }

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value
    setFormData((prev) => ({ ...prev, image_url: url }))
    setImagePreview(url || null)
  }

  const removeImage = () => {
    setImagePreview(null)
    setFormData((prev) => ({ ...prev, image_url: '' }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (!formData.name || !formData.slug) {
      setError('Name and slug are required.')
      return
    }

    startTransition(async () => {
      try {
        if (initialCategory?.id) {
          await updateCategory(initialCategory.id, {
            name: formData.name,
            slug: formData.slug,
            description: formData.description || undefined,
            image_url: formData.image_url || null,
            sort_order: formData.sort_order,
          })
          setSuccess('Category updated successfully!')
        } else {
          await createCategory({
            name: formData.name,
            slug: formData.slug,
            description: formData.description || undefined,
            image_url: formData.image_url || null,
            sort_order: formData.sort_order,
          })
          setSuccess('Category added successfully!')
          setFormData({ name: '', slug: '', description: '', image_url: '', sort_order: 0 })
          setImagePreview(null)
        }
        router.refresh()
        onSuccess?.()
      } catch (err: any) {
        setError(err.message || 'Something went wrong')
      }
    })
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-heading font-semibold text-text-primary">
          {initialCategory ? `Edit Category: ${initialCategory.name}` : 'Add New Category'}
        </h2>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="text-sm text-text-secondary hover:text-text-primary px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        )}
      </div>
      <h2 className="font-semibold text-lg text-text-primary mb-4">
        Add New Category
      </h2>

      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm font-medium border border-red-100 mb-4">
          {error}
        </div>
      )}
      {success && (
        <div className="bg-green-50 text-green-700 p-3 rounded-xl text-sm font-medium border border-green-100 mb-4">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name & Slug row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">
              Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-brand-green focus:border-transparent outline-none transition-all"
              placeholder="e.g. Indoor Plants"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-text-secondary mb-1">
              Slug *
            </label>
            <input
              type="text"
              name="slug"
              value={formData.slug}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm bg-gray-50 focus:ring-2 focus:ring-brand-green outline-none"
              placeholder="e.g. indoor-plants"
            />
            <p className="text-xs text-text-muted mt-1">Auto-generated from name.</p>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-medium text-text-secondary mb-1">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={2}
            className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-brand-green focus:border-transparent outline-none resize-y"
            placeholder="Category description..."
          />
        </div>

        {/* Image Section */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-xs font-medium text-text-secondary">
              Category Media
            </label>
            <div className="flex bg-gray-100 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => setUploadMode('upload')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all ${
                  uploadMode === 'upload'
                    ? 'bg-white text-brand-green shadow-sm'
                    : 'text-text-muted hover:text-text-secondary'
                }`}
              >
                <Upload className="w-3 h-3" />
                Upload
              </button>
              <button
                type="button"
                onClick={() => setUploadMode('url')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-all ${
                  uploadMode === 'url'
                    ? 'bg-white text-brand-green shadow-sm'
                    : 'text-text-muted hover:text-text-secondary'
                }`}
              >
                <Link2 className="w-3 h-3" />
                URL
              </button>
            </div>
          </div>

          {uploadMode === 'upload' ? (
            <ImageUpload
              bucket="categories"
              maxFiles={1}
              maxSizeMB={5}
              existingImages={formData.image_url ? [formData.image_url] : []}
              onImagesChange={(urls) => {
                const url = urls[0] || ''
                setFormData((prev) => ({ ...prev, image_url: url }))
                setImagePreview(url || null)
              }}
            />
          ) : (
            <input
              type="url"
              value={formData.image_url}
              onChange={handleUrlChange}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-brand-green focus:border-transparent outline-none"
              placeholder="https://example.com/image.jpg"
            />
          )}

          {/* Image preview (only needed for URL mode since ImageUpload handles its own preview) */}
          {uploadMode === 'url' && imagePreview && (
            <div className="relative mt-3 inline-block">
              {imagePreview.match(/\.(mp4|webm|ogg|mov)$/i) ? (
                <video
                  src={imagePreview}
                  className="w-24 h-24 rounded-xl object-cover border border-gray-200"
                  muted
                  playsInline
                />
              ) : (
                <div className="relative w-24 h-24 rounded-xl border border-gray-200 overflow-hidden">
                  <Image
                    src={imagePreview}
                    alt="Preview"
                    fill
                    className="object-cover"
                  />
                </div>
              )}
              <button
                type="button"
                onClick={removeImage}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full 
                           w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600 shadow-sm"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>

        {/* Sort order + Submit */}
        <div className="flex items-end gap-4">
          <div className="w-32">
            <label className="block text-xs font-medium text-text-secondary mb-1">
              Sort Order
            </label>
            <input
              type="number"
              name="sort_order"
              value={formData.sort_order}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-brand-green outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={isPending || uploading}
            className="flex-1 bg-brand-green text-white font-semibold py-2 rounded-lg text-sm hover:bg-brand-green-dark transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isPending && (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            )}
            Add Category
          </button>
        </div>
      </form>
    </div>
  )
}
