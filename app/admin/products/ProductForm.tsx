'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { ImageUpload } from '@/components/admin/ImageUpload'
import { VariationsManager, type Variation } from '@/components/admin/VariationsManager'
import { createProduct, updateProduct } from './actions'

const generateSlug = (name: string) => 
  name.toLowerCase()
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()

export function ProductForm({ 
  categories, 
  initialData = null 
}: { 
  categories: any[],
  initialData?: any 
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState('')
  const [showZeroStockWarning, setShowZeroStockWarning] = useState(false)
  const [variations, setVariations] = useState<Variation[]>(
    [...(initialData?.product_variations || [])].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
  )

  const isEdit = !!initialData

  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    slug: initialData?.slug || '',
    description: initialData?.description || '',
    price: initialData?.price || '',
    original_price: initialData?.original_price || '',
    category_id: initialData?.category_id || '',
    stock_quantity: initialData?.stock_quantity || 0,
    tags: initialData?.tags?.join(', ') || '',
    images: initialData?.images || [],
    is_active: initialData?.is_active ?? true,
    is_new_arrival: initialData?.is_new_arrival || false,
    is_best_seller: initialData?.is_best_seller || false,
    is_featured: initialData?.is_featured || false,
    is_combo: initialData?.is_combo || false,
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked
      setFormData(prev => ({ ...prev, [name]: checked }))
    } else {
      setFormData(prev => {
        const newData = { ...prev, [name]: value }
        // Auto-generate slug if name changes and we are not in edit mode
        if (name === 'name' && !isEdit) {
          newData.slug = generateSlug(value)
        }
        return newData
      })
    }
  }

  const handleImagesChange = (urls: string[]) => {
    setFormData(prev => ({ ...prev, images: urls }))
  }

const handleSubmit = (e?: React.FormEvent, isDraft = false, ignoreWarning = false) => {
    if (e) e.preventDefault()
    setError('')
    setShowZeroStockWarning(false)

    if (formData.images.length === 0) {
      setError('At least one image is required.')
      return
    }
    if (!formData.name || !formData.slug || !formData.price) {
      setError('Name, slug, and price are required.')
      return
    }
    
    const productStock = parseInt(formData.stock_quantity as string, 10)
    
    if (isNaN(productStock) || productStock < 0) {
      setError('Stock quantity is required and must be 0 or greater.')
      return
    }
    
    // Create a cleaned copy of variations
    let cleanedVariations = [...variations];

    // Bug 27 & 28 Fix: Validate that variations have required fields and strict number stocks
    if (cleanedVariations.length > 0) {
      // 1. Check for missing names/values
      const incompleteVariation = cleanedVariations.find(v => !v.name?.trim() || !v.value?.trim())
      if (incompleteVariation) {
        setError('Each variation must have a Type (e.g. Size, Color) and a Value (e.g. Small, Red).')
        return
      }
      
      // 2. Safely parse and check variation stocks (Fixes Bug 27)
      for (const v of cleanedVariations) {
        const vStock = parseInt(v.stock_quantity as any, 10);
        if (isNaN(vStock)) {
          setError(`Please either add stock in variation "${v.name}: ${v.value}" or remove the variation.`);
          return;
        }
        if (vStock < 0) {
          setError(`Variation "${v.name}: ${v.value}" stock cannot be negative.`);
          return;
        }
      }

      // Map variations to ensure actual integers are sent to the database
      cleanedVariations = cleanedVariations.map(v => ({
        ...v,
        stock_quantity: parseInt(v.stock_quantity as any, 10)
      }));
    }

    let finalProductStock = productStock;
    if (cleanedVariations.length > 0) {
      finalProductStock = cleanedVariations.reduce((sum, v) => sum + v.stock_quantity, 0);
    }

    if (finalProductStock === 0 && !ignoreWarning && !isDraft) {
      setShowZeroStockWarning(true);
      return;
    }

    const payload = {
      ...formData,
      price: parseFloat(formData.price as string),
      original_price: formData.original_price ? parseFloat(formData.original_price as string) : null,
      stock_quantity: finalProductStock,
      tags: formData.tags.split(',').map((t: string) => t.trim()).filter(Boolean),
      is_active: isDraft ? false : formData.is_active,
      variations: cleanedVariations,
    }

    startTransition(async () => {
      try {
        if (isEdit) {
          await updateProduct(initialData.id, payload)
        } else {
          await createProduct(payload)
        }
        router.refresh()
        router.push('/admin/products')
      } catch (err: any) {
        setError(err.message || 'Something went wrong')
      }
    })
  }

  const hasVariations = variations.length > 0;
  const totalVariationStock = variations.reduce((sum, v) => sum + (parseInt(v.stock_quantity as any, 10) || 0), 0);
  const displayStock = hasVariations ? totalVariationStock : formData.stock_quantity;

  return (
    <form onSubmit={(e) => handleSubmit(e)} className="flex flex-col-reverse lg:flex-row gap-8">
      {/* LEFT COLUMN - Product Info */}
      <div className="flex-1 space-y-6">
        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-medium border border-red-100">
            {error}
          </div>
        )}
        {showZeroStockWarning && (
          <div className="bg-yellow-50 text-yellow-800 p-4 rounded-xl text-sm border border-yellow-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <p className="font-semibold text-yellow-900 mb-1">Warning: Zero Stock</p>
              <p>This product will display as &quot;Out of Stock&quot; because the total quantity is zero. Are you sure you want to publish?</p>
            </div>
            <button
              type="button"
              onClick={() => handleSubmit(undefined, false, true)}
              className="px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-yellow-900 font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Continue Publishing
            </button>
          </div>
        )}

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-semibold text-lg text-text-primary mb-4 border-b border-gray-100 pb-2">Basic Information</h2>
          
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Product Name *</label>
            <input 
              type="text" 
              name="name" 
              value={formData.name} 
              onChange={handleChange} 
              required 
              className="w-full px-4 py-2 rounded-lg border border-gray-200 text-text-primary focus:ring-2 focus:ring-brand-green focus:border-transparent outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Slug *</label>
            <input 
              type="text" 
              name="slug" 
              value={formData.slug} 
              onChange={handleChange} 
              required 
              className="w-full px-4 py-2 rounded-lg border border-gray-200 bg-gray-50 text-text-secondary text-sm focus:ring-2 focus:ring-brand-green outline-none"
            />
            <p className="text-xs text-text-muted mt-1">Auto-generated from name. Used in URLs.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Description</label>
            <textarea 
              name="description" 
              value={formData.description} 
              onChange={handleChange} 
              rows={6}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 text-text-primary text-sm focus:ring-2 focus:ring-brand-green focus:border-transparent outline-none resize-y"
            />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-semibold text-lg text-text-primary mb-4 border-b border-gray-100 pb-2">Pricing & Inventory</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Selling Price (Rs.) *</label>
              <input 
                type="number" 
                name="price" 
                value={formData.price} 
                onChange={handleChange} 
                required
                min="0"
                className="w-full px-4 py-2 rounded-lg border border-gray-200 text-text-primary focus:ring-2 focus:ring-brand-green outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Original Price (Rs.)</label>
              <input 
                type="number" 
                name="original_price" 
                value={formData.original_price} 
                onChange={handleChange} 
                min="0"
                placeholder="Leave empty if not on sale"
                className="w-full px-4 py-2 rounded-lg border border-gray-200 text-text-primary focus:ring-2 focus:ring-brand-green outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Category</label>
              <select 
                name="category_id" 
                value={formData.category_id} 
                onChange={handleChange}
                className="w-full px-4 py-2 rounded-lg border border-gray-200 text-text-primary focus:ring-2 focus:ring-brand-green outline-none bg-white"
              >
                <option value="">Select a category...</option>
                {categories?.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-1">Stock Quantity *</label>
              <input 
                type="number" 
                name="stock_quantity" 
                value={displayStock} 
                onChange={handleChange} 
                disabled={hasVariations}
                required
                min="0"
                className={`w-full px-4 py-2 rounded-lg border outline-none transition-colors ${hasVariations ? 'bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed' : 'border-gray-200 text-text-primary focus:ring-2 focus:ring-brand-green'}`}
              />
              {hasVariations && (
                <p className="text-xs text-brand-green mt-1">Calculated automatically from variations</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1">Tags</label>
            <input 
              type="text" 
              name="tags" 
              value={formData.tags} 
              onChange={handleChange} 
              placeholder="e.g. indoor, low-maintenance, air-purifying"
              className="w-full px-4 py-2 rounded-lg border border-gray-200 text-text-primary text-sm focus:ring-2 focus:ring-brand-green outline-none"
            />
            <p className="text-xs text-text-muted mt-1">Comma separated values</p>
          </div>
          
          <VariationsManager
            variations={variations}
            onChange={setVariations}
          />
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="font-semibold text-lg text-text-primary mb-4 border-b border-gray-100 pb-2">Media</h2>
          <ImageUpload onImagesChange={handleImagesChange} initialImages={formData.images} />
        </div>
      </div>

      {/* RIGHT COLUMN - Settings */}
      <div className="w-full lg:w-80 space-y-6 shrink-0">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-6">
          <h2 className="font-semibold text-lg text-text-primary border-b border-gray-100 pb-2">Publish Settings</h2>
          
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-text-primary">Active Status</p>
              <p className="text-xs text-text-muted mt-0.5">Visible on store</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" name="is_active" checked={formData.is_active} onChange={handleChange} className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-green"></div>
            </label>
          </div>

          <div className="space-y-3 pt-4 border-t border-gray-100">
            <button 
              type="button"
              onClick={(e) => handleSubmit(e, true)}
              disabled={isPending}
              className="w-full py-2.5 px-4 bg-white border border-gray-300 text-text-secondary rounded-lg font-medium text-sm hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Save as Draft
            </button>
            <button 
              type="submit"
              disabled={isPending}
              className="w-full py-2.5 px-4 bg-brand-green text-white rounded-lg font-semibold text-sm hover:bg-brand-green-dark transition-colors shadow-sm disabled:opacity-50 flex justify-center items-center gap-2"
            >
              {isPending && <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>}
              {isEdit ? 'Update Product' : 'Publish Product'}
            </button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-semibold text-lg text-text-primary mb-4 border-b border-gray-100 pb-2">Product Labels</h2>
          
          <label className="flex items-start gap-3 cursor-pointer group">
            <div className="flex items-center h-5">
              <input type="checkbox" name="is_new_arrival" checked={formData.is_new_arrival} onChange={handleChange} className="w-4 h-4 text-brand-green rounded border-gray-300 focus:ring-brand-green" />
            </div>
            <div>
              <p className="text-sm font-medium text-text-primary group-hover:text-brand-green transition-colors">New Arrival</p>
              <p className="text-xs text-text-muted">Shows NEW badge on card</p>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer group">
            <div className="flex items-center h-5">
              <input type="checkbox" name="is_best_seller" checked={formData.is_best_seller} onChange={handleChange} className="w-4 h-4 text-brand-green rounded border-gray-300 focus:ring-brand-green" />
            </div>
            <div>
              <p className="text-sm font-medium text-text-primary group-hover:text-brand-green transition-colors">Best Seller</p>
              <p className="text-xs text-text-muted">Appears in Best Sellers section</p>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer group">
            <div className="flex items-center h-5">
              <input type="checkbox" name="is_featured" checked={formData.is_featured} onChange={handleChange} className="w-4 h-4 text-brand-green rounded border-gray-300 focus:ring-brand-green" />
            </div>
            <div>
              <p className="text-sm font-medium text-text-primary group-hover:text-brand-green transition-colors">Featured</p>
              <p className="text-xs text-text-muted">Highlights on homepage</p>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer group">
            <div className="flex items-center h-5">
              <input type="checkbox" name="is_combo" checked={formData.is_combo} onChange={handleChange} className="w-4 h-4 text-brand-green rounded border-gray-300 focus:ring-brand-green" />
            </div>
            <div>
              <p className="text-sm font-medium text-text-primary group-hover:text-brand-green transition-colors">Combo Deal</p>
              <p className="text-xs text-text-muted">Appears in Combo Deals section</p>
            </div>
          </label>
        </div>
      </div>
    </form>
  )
}
