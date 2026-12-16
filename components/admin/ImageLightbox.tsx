'use client'
import { useState, useEffect, useCallback } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'

interface ImageLightboxProps {
  src: string
  alt?: string
  allImages?: string[]  // optional: for navigation between multiple images
  onClose?: () => void
  isOpen?: boolean       // controlled mode
  children?: React.ReactNode  // clickable trigger element
}

/**
 * ImageLightbox — A premium full-screen modal for viewing images.
 * Can be used in two modes:
 *   1. Uncontrolled: Wrap a clickable element as children, clicking opens the lightbox.
 *   2. Controlled: Pass isOpen + onClose to control externally.
 */
export function ImageLightbox({
  src,
  alt = 'Full size image',
  allImages,
  onClose,
  isOpen: controlledIsOpen,
  children,
}: ImageLightboxProps) {
  const [internalOpen, setInternalOpen] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)

  const isControlled = controlledIsOpen !== undefined
  const isOpen = isControlled ? controlledIsOpen : internalOpen

  const images = allImages && allImages.length > 0 ? allImages : [src]
  const currentSrc = images[currentIndex] || src

  const isVideo = (url: string) => {
    const lowerUrl = url.toLowerCase()
    return lowerUrl.includes('.mp4') || lowerUrl.includes('.webm') || lowerUrl.includes('.ogg') || lowerUrl.includes('.mov') ||
           lowerUrl.includes('video/mp4') || lowerUrl.includes('video/webm') || lowerUrl.includes('video/quicktime')
  }

  // Sync index when src changes
  useEffect(() => {
    if (allImages && allImages.length > 0) {
      const idx = allImages.indexOf(src)
      if (idx >= 0) setCurrentIndex(idx)
    }
  }, [src, allImages])

  const handleOpen = useCallback(() => {
    if (!isControlled) {
      setInternalOpen(true)
    }
    // Reset to the src's index
    if (allImages && allImages.length > 0) {
      const idx = allImages.indexOf(src)
      setCurrentIndex(idx >= 0 ? idx : 0)
    } else {
      setCurrentIndex(0)
    }
    setIsAnimating(true)
  }, [isControlled, src, allImages])

  const handleClose = useCallback(() => {
    setIsAnimating(false)
    setTimeout(() => {
      if (isControlled) {
        onClose?.()
      } else {
        setInternalOpen(false)
      }
    }, 200)
  }, [isControlled, onClose])

  const handlePrev = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentIndex(prev => (prev > 0 ? prev - 1 : images.length - 1))
  }, [images.length])

  const handleNext = useCallback((e: React.MouseEvent) => {
    e.stopPropagation()
    setCurrentIndex(prev => (prev < images.length - 1 ? prev + 1 : 0))
  }, [images.length])

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose()
      if (e.key === 'ArrowLeft') setCurrentIndex(prev => (prev > 0 ? prev - 1 : images.length - 1))
      if (e.key === 'ArrowRight') setCurrentIndex(prev => (prev < images.length - 1 ? prev + 1 : 0))
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, handleClose, images.length])

  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  // Trigger for opening animation
  useEffect(() => {
    if (isOpen) {
      requestAnimationFrame(() => setIsAnimating(true))
    }
  }, [isOpen])

  return (
    <>
      {/* Clickable trigger */}
      {children && (
        <div
          onClick={(e) => {
            e.stopPropagation()
            handleOpen()
          }}
          className="cursor-pointer"
          title="Click to view full size"
        >
          {children}
        </div>
      )}

      {/* Lightbox overlay */}
      {isOpen && (
        <div
          className={`fixed inset-0 z-[9999] flex items-center justify-center transition-all duration-300 ${
            isAnimating ? 'bg-black/85 backdrop-blur-sm' : 'bg-black/0'
          }`}
          onClick={handleClose}
        >
          {/* Close button */}
          <button
            onClick={handleClose}
            className={`absolute top-4 right-4 z-10 w-10 h-10 rounded-full 
                       bg-white/10 hover:bg-white/20 backdrop-blur-md
                       flex items-center justify-center text-white
                       transition-all duration-300 border border-white/20
                       ${isAnimating ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}
            title="Close (Esc)"
          >
            <X size={20} />
          </button>

          {/* Image counter */}
          {images.length > 1 && (
            <div className={`absolute top-4 left-1/2 -translate-x-1/2 z-10
                            px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md
                            text-white text-sm font-medium border border-white/20
                            transition-all duration-300
                            ${isAnimating ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
              {currentIndex + 1} / {images.length}
            </div>
          )}

          {/* Previous button */}
          {images.length > 1 && (
            <button
              onClick={handlePrev}
              className={`absolute left-4 z-10 w-12 h-12 rounded-full
                         bg-white/10 hover:bg-white/20 backdrop-blur-md
                         flex items-center justify-center text-white
                         transition-all duration-300 border border-white/20
                         ${isAnimating ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'}`}
              title="Previous image"
            >
              <ChevronLeft size={24} />
            </button>
          )}

          {/* Main media content */}
          <div
            className={`max-w-[90vw] max-h-[85vh] transition-all duration-300 ${
              isAnimating ? 'opacity-100 scale-100' : 'opacity-0 scale-90'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            {isVideo(currentSrc) ? (
              <video
                key={currentSrc}
                src={currentSrc}
                controls
                autoPlay
                className="max-w-full max-h-[85vh] rounded-xl shadow-2xl"
              />
            ) : currentSrc.toLowerCase().includes('.heic') || currentSrc.toLowerCase().includes('.heif') ? (
              <div 
                key={currentSrc}
                className="w-[80vw] sm:w-[600px] h-[50vh] max-h-[85vh] rounded-xl shadow-2xl flex flex-col items-center justify-center text-white bg-black/50 border border-white/10"
              >
                <div className="mb-4 p-4 bg-white/10 rounded-full">
                  <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>
                    <circle cx="9" cy="9" r="2"/>
                    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
                  </svg>
                </div>
                <h3 className="text-xl font-bold mb-2">HEIC Image</h3>
                <p className="text-sm text-gray-300 text-center px-6">
                  HEIC format is not supported by your web browser. 
                  <br/>You can download the file or view it on a compatible device (like an iPhone or Mac).
                </p>
                <a 
                  href={currentSrc}
                  download
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 px-6 py-2 bg-white text-black font-medium rounded-full hover:bg-gray-200 transition-colors"
                >
                  Download File
                </a>
              </div>
            ) : (
              <img
                key={currentSrc}
                src={currentSrc}
                alt={alt}
                className="max-w-full max-h-[85vh] rounded-xl shadow-2xl object-contain"
                style={{ background: 'rgba(255,255,255,0.05)' }}
              />
            )}
          </div>

          {/* Next button */}
          {images.length > 1 && (
            <button
              onClick={handleNext}
              className={`absolute right-4 z-10 w-12 h-12 rounded-full
                         bg-white/10 hover:bg-white/20 backdrop-blur-md
                         flex items-center justify-center text-white
                         transition-all duration-300 border border-white/20
                         ${isAnimating ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-4'}`}
              title="Next image"
            >
              <ChevronRight size={24} />
            </button>
          )}
        </div>
      )}
    </>
  )
}
