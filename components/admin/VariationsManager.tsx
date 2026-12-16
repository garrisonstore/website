'use client'
import { useState } from 'react'
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react'

export interface Variation {
  id: string           // temp client-side ID
  name: string         // variation type — "Size", "Color", "Material"
  value: string        // variation value — "Small", "Red", "Ceramic"
  price_adjustment: number
  stock_quantity: number
  sku: string
  is_active: boolean
}

interface Props {
  variations: Variation[]
  onChange: (variations: Variation[]) => void
}

export function VariationsManager({ variations, onChange }: Props) {
  const [isExpanded, setIsExpanded] = useState(true)

  // Common variation type suggestions
  const variationTypeSuggestions = ['Size', 'Color', 'Material', 'Style', 'Type']
  const valueSuggestions: Record<string, string[]> = {
    Size: ['Small', 'Medium', 'Large', 'XL', 'XXL', 'S', 'M', 'L'],
    Color: ['Black', 'White', 'Brown', 'Green', 'Gold', 'Silver', 'Beige', 'Grey'],
    Material: ['Ceramic', 'Wood', 'Metal', 'Glass', 'Plastic', 'Fabric', 'Clay'],
    Style: ['Modern', 'Classic', 'Rustic', 'Minimalist', 'Boho'],
    Type: ['Indoor', 'Outdoor', 'Hanging', 'Standing', 'Wall-mounted'],
  }

  const addVariation = () => {
    const newVariation: Variation = {
      id: `temp-${Date.now()}`,
      name: '',
      value: '',
      price_adjustment: 0,
      stock_quantity: 0,
      sku: '',
      is_active: true,
    }
    onChange([...variations, newVariation])
  }

  const updateVariation = (id: string, field: keyof Variation, value: any) => {
    onChange(variations.map(v => v.id === id ? { ...v, [field]: value } : v))
  }

  const removeVariation = (id: string) => {
    onChange(variations.filter(v => v.id !== id))
  }

  const duplicateVariation = (variation: Variation) => {
    const duplicate = {
      ...variation,
      id: `temp-${Date.now()}`,
      value: `${variation.value} (copy)`,
    }
    onChange([...variations, duplicate])
  }

  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden">
      {/* Header */}
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 bg-gray-50 
                   hover:bg-gray-100 transition-colors text-left"
      >
        <div>
          <h3 className="font-semibold text-gray-900">Product Variations</h3>
          <p className="text-sm text-gray-500 mt-0.5">
            {variations.length === 0
              ? 'Add sizes, colors, or other variants of this product'
              : `${variations.length} variation${variations.length !== 1 ? 's' : ''} added`}
          </p>
        </div>
        {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>

      {isExpanded && (
        <div className="p-4">
          {/* Column headers */}
          {variations.length > 0 && (
            <div className="hidden md:grid grid-cols-12 gap-2 mb-2 px-1">
              <div className="col-span-2 text-xs font-medium text-gray-500 uppercase">Type</div>
              <div className="col-span-2 text-xs font-medium text-gray-500 uppercase">Value</div>
              <div className="col-span-2 text-xs font-medium text-gray-500 uppercase">Price Adj. (Rs.)</div>
              <div className="col-span-2 text-xs font-medium text-gray-500 uppercase">Stock</div>
              <div className="col-span-2 text-xs font-medium text-gray-500 uppercase">SKU</div>
              <div className="col-span-1 text-xs font-medium text-gray-500 uppercase">Active</div>
              <div className="col-span-1"></div>
            </div>
          )}

          {/* Variation rows */}
          <div className="space-y-2">
            {variations.map((variation) => (
              <div
                key={variation.id}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 p-3 
                           bg-gray-50 rounded-lg border border-gray-100"
              >
                {/* Variation Type — e.g. Size, Color */}
                <div className="md:col-span-2">
                  <select
                    value={variation.name}
                    onChange={e => updateVariation(variation.id, 'name', e.target.value)}
                    className="w-full text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green bg-white"
                  >
                    <option value="" disabled>Select Type...</option>
                    {Array.from(new Set([...variationTypeSuggestions, 'Scent', 'Finish', 'Weight', variation.name]))
                      .filter(Boolean)
                      .map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                {/* Variation Value — e.g. Small, Red */}
                <div className="md:col-span-2">
                  <input
                    type="text"
                    value={variation.value}
                    onChange={e => updateVariation(variation.id, 'value', e.target.value)}
                    placeholder="e.g. Small, Red, 5ft"
                    className="w-full text-sm border border-gray-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green"
                  />
                </div>

                {/* Price adjustment — positive adds to base price, negative subtracts */}
                <div className="md:col-span-2">
                  <div className="relative">
                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                      Rs.
                    </span>
                    <input
                      type="number"
                      value={variation.price_adjustment}
                      onChange={e => updateVariation(variation.id, 'price_adjustment', parseFloat(e.target.value) || 0)}
                      placeholder="0"
                      className="w-full text-sm border border-gray-200 rounded-lg pl-7 pr-2 py-1.5
                                 focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green"
                    />
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5 pl-1">
                    {variation.price_adjustment > 0
                      ? `+Rs. ${variation.price_adjustment} added`
                      : variation.price_adjustment < 0
                      ? `Rs. ${Math.abs(variation.price_adjustment)} less`
                      : 'Same price'}
                  </p>
                </div>

                {/* Stock for this variation */}
                <div className="md:col-span-2">
                  <input
                    type="number"
                    value={variation.stock_quantity}
                    onChange={e => updateVariation(variation.id, 'stock_quantity', parseInt(e.target.value) || 0)}
                    min={0}
                    className="w-full text-sm border border-gray-200 rounded-lg px-2 py-1.5
                               focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green"
                  />
                </div>

                {/* SKU — optional */}
                <div className="md:col-span-2">
                  <input
                    type="text"
                    value={variation.sku}
                    onChange={e => updateVariation(variation.id, 'sku', e.target.value)}
                    placeholder="Optional"
                    className="w-full text-sm border border-gray-200 rounded-lg px-2 py-1.5
                               focus:outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green"
                  />
                </div>

                {/* Active toggle */}
                <div className="md:col-span-1 flex md:justify-center items-center justify-between">
                  <span className="text-sm font-medium text-gray-500 md:hidden">Active</span>
                  <button
                    type="button"
                    onClick={() => updateVariation(variation.id, 'is_active', !variation.is_active)}
                    className={`w-10 h-5 rounded-full transition-colors relative ${
                      variation.is_active ? 'bg-brand-green' : 'bg-gray-300'
                    }`}
                  >
                    <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full 
                                     shadow transition-transform ${
                                       variation.is_active ? 'translate-x-5' : 'translate-x-0.5'
                                     }`}
                    />
                  </button>
                </div>

                {/* Actions */}
                <div className="md:col-span-1 flex md:justify-center items-center justify-between border-t border-gray-200 pt-2 mt-2 md:border-0 md:pt-0 md:mt-0">
                  <span className="text-sm font-medium text-gray-500 md:hidden">Remove</span>
                  <button
                    type="button"
                    onClick={() => removeVariation(variation.id)}
                    className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 
                               rounded-lg transition-colors"
                    title="Remove variation"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Empty state */}
          {variations.length === 0 && (
            <div className="text-center py-6 text-gray-400">
              <p className="text-sm">No variations added yet.</p>
              <p className="text-xs mt-1">
                Add variations if this product comes in different sizes, colors, or types.
              </p>
            </div>
          )}

          {/* Add variation button */}
          <button
            type="button"
            onClick={addVariation}
            className="mt-3 w-full flex items-center justify-center gap-2 py-2 px-4
                       border-2 border-dashed border-gray-300 rounded-lg text-sm
                       text-gray-500 hover:border-brand-green hover:text-brand-green transition-colors"
          >
            <Plus size={16} />
            Add Variation
          </button>

          {/* Quick add common sets */}
          {variations.length === 0 && (
            <div className="mt-3">
              <p className="text-xs text-gray-400 mb-2">Quick add:</p>
              <div className="flex gap-2 flex-wrap">
                {[
                  { label: 'S / M / L', items: [
                    { name: 'Size', value: 'Small', price_adjustment: 0 },
                    { name: 'Size', value: 'Medium', price_adjustment: 500 },
                    { name: 'Size', value: 'Large', price_adjustment: 1000 },
                  ]},
                  { label: 'Small / Large', items: [
                    { name: 'Size', value: 'Small', price_adjustment: 0 },
                    { name: 'Size', value: 'Large', price_adjustment: 800 },
                  ]},
                  { label: 'Colors', items: [
                    { name: 'Color', value: 'Black', price_adjustment: 0 },
                    { name: 'Color', value: 'White', price_adjustment: 0 },
                    { name: 'Color', value: 'Brown', price_adjustment: 0 },
                  ]},
                ].map(preset => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      const newVariations = preset.items.map(item => ({
                        id: `temp-${Date.now()}-${Math.random()}`,
                        ...item,
                        stock_quantity: 0,
                        sku: '',
                        is_active: true,
                      }))
                      onChange([...variations, ...newVariations])
                    }}
                    className="text-xs px-3 py-1.5 bg-gray-100 hover:bg-brand-green 
                               hover:text-white rounded-full transition-colors"
                  >
                    + {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
