'use client'
import { useState } from 'react'

interface Variation {
  id: string
  name: string
  value: string
  price_adjustment: number
  stock_quantity: number
}

interface Props {
  variationGroups: Record<string, Variation[]>
  basePrice: number
  onVariationChange: (variation: Variation | null) => void
}

export function VariationSelector({ variationGroups, basePrice, onVariationChange }: Props) {
  const [selected, setSelected] = useState<Record<string, Variation>>({})

  const handleSelect = (groupName: string, variation: Variation) => {
    const newSelected = { ...selected, [groupName]: variation }
    setSelected(newSelected)
    // Pass the last selected variation's price adjustment up
    onVariationChange(variation)
  }

  if (Object.keys(variationGroups).length === 0) return null

  return (
    <div className="space-y-4 my-4">
      {Object.entries(variationGroups).map(([groupName, variations]) => (
        <div key={groupName}>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {groupName}
            {selected[groupName] && (
              <span className="ml-2 text-brand-green font-normal">
                — {selected[groupName].value}
                {selected[groupName].price_adjustment !== 0 && (
                  <span className="text-gray-500">
                    {selected[groupName].price_adjustment > 0 ? ' +' : ' '}
                    Rs. {selected[groupName].price_adjustment.toLocaleString()}
                  </span>
                )}
              </span>
            )}
          </label>

          <div className="flex flex-wrap gap-2">
            {variations.map(variation => {
              const isSelected = selected[groupName]?.id === variation.id
              const isOutOfStock = variation.stock_quantity === 0

              return (
                <button
                  key={variation.id}
                  type="button"
                  onClick={() => !isOutOfStock && handleSelect(groupName, variation)}
                  disabled={isOutOfStock}
                  className={`
                    px-4 py-2 rounded-lg text-sm font-medium border-2 transition-all
                    ${isSelected
                      ? 'border-brand-green bg-brand-green text-white'
                      : isOutOfStock
                      ? 'border-gray-200 bg-gray-50 text-gray-300 cursor-not-allowed line-through'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-brand-green hover:text-brand-green'
                    }
                  `}
                >
                  {variation.value}
                  {variation.price_adjustment > 0 && (
                    <span className={`ml-1 text-xs ${isSelected ? 'text-white/80' : 'text-gray-400'}`}>
                      +Rs.{variation.price_adjustment.toLocaleString()}
                    </span>
                  )}
                  {isOutOfStock && (
                    <span className="ml-1 text-xs">Out of stock</span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
