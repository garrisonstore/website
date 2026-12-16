'use client'
import { useState } from 'react'
import { ImageLightbox } from './ImageLightbox'
import Image from 'next/image'

interface ProductImagePreviewProps {
  src: string
  alt: string
  allImages?: string[]
}

/**
 * Clickable product image thumbnail for the admin products table.
 * Opens a full-size lightbox when clicked.
 */
export function ProductImagePreview({ src, alt, allImages }: ProductImagePreviewProps) {
  const [isOpen, setIsOpen] = useState(false)
  const isVideo = /\.(mp4|webm|ogg|mov)$/i.test(src)

  return (
    <>
      {isVideo ? (
        <video
          src={src}
          className="w-12 h-12 rounded-lg object-contain bg-gray-100 border border-gray-200 cursor-pointer hover:ring-2 hover:ring-brand-green/40 transition-all"
          muted
          playsInline
          onClick={() => setIsOpen(true)}
          title="Click to view full size"
        />
      ) : (
        <div 
          className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-100 border border-gray-200 cursor-pointer hover:ring-2 hover:ring-brand-green/40 transition-all"
          onClick={() => setIsOpen(true)}
          title="Click to view full size"
        >
          <Image
            src={src}
            alt={alt}
            fill
            sizes="48px"
            className="object-contain"
          />
        </div>
      )}

      {isOpen && (
        <ImageLightbox
          src={src}
          alt={alt}
          allImages={allImages}
          isOpen={true}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  )
}
