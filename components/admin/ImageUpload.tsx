'use client'
import { useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Upload, X, CheckCircle, AlertCircle, Image as ImageIcon } from 'lucide-react'
import { ImageLightbox } from './ImageLightbox'
import Image from 'next/image'
import { useAuth } from '@/components/providers/AuthProvider'

const supabase = createClient()

interface UploadingFile {
  id: string
  name: string
  size: number
  progress: number           // 0 to 100
  status: 'uploading' | 'done' | 'error'
  error?: string
  previewUrl: string         // local blob URL for instant preview
  publicUrl?: string         // Supabase public URL after upload
  isVideo: boolean
  originalFile?: File
}

interface Props {
  existingImages?: string[]  // for edit form
  initialImages?: string[]   // some older code might pass this
  onImagesChange: (urls: string[]) => void
  bucket?: string            // 'products' or 'categories'
  maxFiles?: number
  maxSizeMB?: number
}

export function ImageUpload({
  existingImages = [],
  initialImages = [],
  onImagesChange,
  bucket = 'products',
  maxFiles = 6,
  maxSizeMB = 15,
}: Props) {
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([])
  
  // Handle both initialImages and existingImages gracefully depending on who calls it
  const [completedUrls, setCompletedUrls] = useState<string[]>(
    existingImages.length > 0 ? existingImages : initialImages
  )
  const [isDragOver, setIsDragOver] = useState(false)
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null)

  const { session } = useAuth()

  const updateFileProgress = (id: string, updates: Partial<UploadingFile>) => {
    setUploadingFiles(prev =>
      prev.map(f => f.id === id ? { ...f, ...updates } : f)
    )
  }

  const uploadFile = async (file: File): Promise<string | null> => {
    const fileId = `${Date.now()}-${Math.random().toString(36).slice(2)}`
    // Define allowed types — images and videos
    const allowedImageTypes = [
      'image/jpeg',
      'image/jpg', 
      'image/png',
      'image/webp',
      'image/heic',      // iPhone photo format
      'image/heif',      // iPhone photo format (alternate)
    ]
    const allowedVideoTypes = [
      'video/mp4',
      'video/webm',
      'video/quicktime', // iPhone video format (.mov files)
    ]

    const fileExt = file.name.split('.').pop()?.toLowerCase() || ''
    const isHeic = ['heic', 'heif'].includes(fileExt)
    const isMov = fileExt === 'mov'

    const effectiveType = file.type || 
      (isHeic ? 'image/heic' : isMov ? 'video/quicktime' : file.type)

    const isImage = allowedImageTypes.includes(effectiveType) || isHeic
    const isVideo = allowedVideoTypes.includes(effectiveType) || isMov

    // Validate file type
    if (!isImage && !isVideo) {
      setUploadingFiles(prev => [...prev, {
        id: `type-error-${Date.now()}`,
        name: file.name,
        size: file.size,
        progress: 0,
        status: 'error',
        previewUrl: '',
        error: `Invalid file type: ${file.type || fileExt}. Only JPG, PNG, WEBP, HEIC images and MP4, WEBM, MOV videos are allowed.`,
        originalFile: file,
        isVideo,
      }])
      return null
    }

    // Validate file size — different limits for images and videos
    
const maxImageSize = maxSizeMB * 1024 * 1024
const maxVideoSize = 50 * 1024 * 1024  // 50MB for videos
const maxSize = isVideo ? maxVideoSize : maxImageSize
const maxSizeLabel = isVideo ? '50MB' : `${maxSizeMB}MB`
    if (file.size > maxSize) {
      setUploadingFiles(prev => [...prev, {
        id: `size-error-${Date.now()}`,
        name: file.name,
        size: file.size,
        progress: 0,
        status: 'error',
        previewUrl: '',
        error: `File too large: ${(file.size / 1024 / 1024).toFixed(1)}MB. Maximum size for ${isVideo ? 'videos' : 'images'} is ${maxSizeLabel}.`,
        originalFile: file,
        isVideo,
      }])
      return null
    }

    // Generate unique file path
    const fileName = `${fileId}.${fileExt}`
    const filePath = `${bucket}/${fileName}`
    const previewUrl = isImage ? URL.createObjectURL(file) : ''

    // Add this file to the uploading list at 0%
    setUploadingFiles(prev => [...prev, {
      id: fileId,
      name: file.name,
      size: file.size,
      progress: 0,
      status: 'uploading',
      previewUrl,
      originalFile: file,   // store original file for retry
      isVideo,
    }])

    // Simulate progress up to 90% while upload is in progress
    let simulatedProgress = 0
    const progressInterval = setInterval(() => {
      const increment = Math.max(0.5, (90 - simulatedProgress) * 0.08)
      simulatedProgress = Math.min(simulatedProgress + increment, 90)
      updateFileProgress(fileId, { progress: Math.floor(simulatedProgress) })
    }, 300)

        let result: any = null
    let uploadError: Error | null = null

    // Compress images in browser before uploading to save Cloudinary storage & bandwidth
    const compressImageIfNeeded = async (inputFile: File): Promise<File> => {
      if (!isImage || inputFile.type === 'image/gif' || inputFile.size < 400 * 1024) {
        return inputFile
      }
      try {
        const bitmap = await createImageBitmap(inputFile)
        const maxDim = 1600
        let { width, height } = bitmap
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height)
          width = Math.round(width * ratio)
          height = Math.round(height * ratio)
        }
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) return inputFile
        ctx.drawImage(bitmap, 0, 0, width, height)
        bitmap.close()

        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, 'image/webp', 0.82)
        )
        if (blob && blob.size < inputFile.size) {
          const baseName = inputFile.name.replace(/\.[^.]+$/, '')
          return new File([blob], `${baseName}.webp`, { type: 'image/webp' })
        }
      } catch {
        // Fall back to original file if browser cannot decode (e.g. HEIC)
      }
      return inputFile
    }

    const fileToUpload = await compressImageIfNeeded(file)

    // Retry loop — up to 3 attempts (direct browser-to-Cloudinary signed upload)
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        const signRes = await fetch(`/api/upload?bucket=${encodeURIComponent(bucket)}`)
        const signData = await signRes.json()
        if (!signRes.ok || signData.error) {
          throw new Error(signData.error || `Sign failed with status ${signRes.status}`)
        }

        const formData = new FormData()
        formData.append('file', fileToUpload)
        formData.append('api_key', signData.apiKey)
        formData.append('timestamp', signData.timestamp)
        formData.append('folder', signData.folder)
        formData.append('signature', signData.signature)

        const resourceType = isVideo ? 'video' : 'image'
        const res = await fetch(
          `https://api.cloudinary.com/v1_1/${signData.cloudName}/${resourceType}/upload`,
          {
            method: 'POST',
            body: formData,
          }
        )

        const data = await res.json()
        if (!res.ok || data.error) {
          throw new Error(data?.error?.message || data?.error || `Upload failed with status ${res.status}`)
        }

        result = { publicUrl: data.secure_url }
        break // Success — exit retry loop
      } catch (err: any) {
        uploadError = err
        console.error(`Upload attempt ${attempt} failed:`, err.message)
        if (attempt < 3) {
          await new Promise(r => setTimeout(r, 1000))
        }
      }
    }

    clearInterval(progressInterval)

    if (!result || result.error) {
      updateFileProgress(fileId, {
        status: 'error',
        progress: 0,
        error: result?.error || uploadError?.message || 'Upload failed after 3 attempts',
      })
      return null
    }

    // Success — jump to 100%
    updateFileProgress(fileId, { progress: 100, status: 'done', publicUrl: result.publicUrl })

    const publicUrl = result.publicUrl

    // After 1.5 seconds, move from uploading list to completed grid
    setTimeout(() => {
      setUploadingFiles(prev => prev.filter(f => f.id !== fileId))
      setCompletedUrls(prev => {
        const updated = [...prev, publicUrl]
        onImagesChange(updated)
        return updated
      })
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }, 1500)

    return publicUrl
  }

  const handleFiles = useCallback(async (files: File[]) => {
    const remaining = maxFiles - completedUrls.length - uploadingFiles.length
    if (remaining <= 0) {
      alert(`Maximum ${maxFiles} files allowed.`)
      return
    }

    const filesToUpload = files.slice(0, remaining)

    for (const file of filesToUpload) {
      const fileExt = file.name.split('.').pop()?.toLowerCase() || ''
      const isHeic = ['heic', 'heif'].includes(fileExt)
      const isMov = ['mov'].includes(fileExt)

      const isImage = file.type.startsWith('image/') || isHeic
      const isVideo = file.type.startsWith('video/') || isMov

      // Validate type
      if (!isImage && !isVideo) {
        alert(`${file.name} is not a valid image or video.`)
        continue
      }

      // Validate size
      if (isVideo && file.size > 50 * 1024 * 1024) {
        alert(`${file.name} is too large. Maximum video size is 50MB.`)
        continue
      } else if (isImage && file.size > maxSizeMB * 1024 * 1024) {
        alert(`${file.name} is too large. Maximum image size is ${maxSizeMB}MB.`)
        continue
      }

      // Upload — do not await so multiple files upload in parallel
      // eslint-disable-next-line react-hooks/exhaustive-deps
      uploadFile(file)
    }
  }, [completedUrls, uploadingFiles, maxFiles, maxSizeMB, bucket])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const files = Array.from(e.dataTransfer.files)
    handleFiles(files)
  }, [handleFiles])

  const removeCompleted = (url: string) => {
    setCompletedUrls(prev => {
      const updated = prev.filter(u => u !== url)
      onImagesChange(updated)
      return updated
    })
  }

  const totalFiles = completedUrls.length + uploadingFiles.length
  const hasSpace = totalFiles < maxFiles

  return (
    <div className="space-y-3">
      {/* Drop zone — only show if space available */}
      {hasSpace && (
        <div
          onDrop={handleDrop}
          onDragOver={e => { e.preventDefault(); setIsDragOver(true) }}
          onDragLeave={() => setIsDragOver(false)}
          onClick={() => document.getElementById(`file-input-${bucket}`)?.click()}
          className={`
            border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all
            ${isDragOver
              ? 'border-brand-green bg-brand-green/5 scale-[1.01]'
              : 'border-gray-300 hover:border-brand-green hover:bg-gray-50'
            }
          `}
        >
          <input
            id={`file-input-${bucket}`}
            type="file"
            multiple
            accept="image/jpeg,image/jpg,image/png,image/webp,image/heic,image/heif,video/mp4,video/webm,video/quicktime"
            className="hidden"
            onChange={e => handleFiles(Array.from(e.target.files || []))}
          />
          <Upload
            size={28}
            className={`mx-auto mb-3 ${isDragOver ? 'text-brand-green' : 'text-gray-400'}`}
          />
          <p className={`text-sm font-medium ${isDragOver ? 'text-brand-green' : 'text-gray-600'}`}>
            {isDragOver ? 'Drop media here' : 'Click to upload or drag and drop'}
          </p>
          <p className="text-xs text-gray-400 mt-1">
            PNG, JPG, WEBP (max {maxSizeMB}MB) or MP4, WEBM, MOV (max 50MB) · {maxFiles - totalFiles} slot{maxFiles - totalFiles !== 1 ? 's' : ''} remaining
          </p>
        </div>
      )}

      <div className="mt-3">
        {/* Divider */}
        <div className="flex items-center gap-3 mb-3">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-xs text-gray-400 whitespace-nowrap">
            or paste an image URL
          </span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        {/* URL input row */}
        <div className="flex gap-2">
          <input
            type="url"
            id={`url-paste-input-${bucket}`}
            placeholder="https://example.com/product-image.jpg"
            className="flex-1 border border-gray-200 rounded-lg px-3 py-2 
                       text-sm focus:outline-none focus:ring-2 
                       focus:ring-brand-green/30 focus:border-brand-green"
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault()
                const input = e.target as HTMLInputElement
                const url = input.value.trim()
                if (!url) return
                const updated = [...completedUrls, url]
                setCompletedUrls(updated)
                onImagesChange(updated)
                input.value = ''
              }
            }}
          />
          <button
            type="button"
            onClick={() => {
              const input = document.getElementById(
                `url-paste-input-${bucket}`
              ) as HTMLInputElement
              const url = input?.value.trim()
              if (!url) return
              const updated = [...completedUrls, url]
              setCompletedUrls(updated)
              onImagesChange(updated)
              input.value = ''
            }}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 
                       text-sm rounded-lg transition-colors whitespace-nowrap 
                       font-medium"
          >
            Add
          </button>
        </div>
      </div>

      {/* Currently uploading files — with progress bars */}
      {uploadingFiles.length > 0 && (
        <div className="space-y-2">
          {uploadingFiles.map(file => (
            <div
              key={file.id}
              className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl border border-gray-100"
            >
              {/* Thumbnail preview */}
              <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
                {file.previewUrl ? (
                  file.isVideo ? (
                    <video src={file.previewUrl} className="w-full h-full object-contain" muted playsInline />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={file.previewUrl} alt="" className="w-full h-full object-contain" />
                  )
                ) : (
                  // Video placeholder — shows when no thumbnail available
                  <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={1.5}
                      className="w-6 h-6 text-gray-400"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z"
                      />
                    </svg>
                  </div>
                )}
              </div>

              {/* File info + progress bar */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-sm font-medium text-gray-700 truncate max-w-[120px] sm:max-w-none">
                    {file.name}
                  </p>
                  <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                    {file.status === 'uploading' && (
                      <>
                        <span className="text-xs text-gray-500 font-medium">
                          {file.progress}%
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setUploadingFiles(prev => prev.filter(f => f.id !== file.id))
                          }}
                          className="text-xs text-gray-400 hover:text-red-500 
                                     transition-colors ml-1 underline"
                          title="Cancel this upload"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                    {file.status === 'done' && (
                      <CheckCircle size={16} className="text-green-500" />
                    )}
                    {file.status === 'error' && (
                      <AlertCircle size={16} className="text-red-500" />
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      file.status === 'error'
                        ? 'bg-red-500'
                        : file.status === 'done'
                        ? 'bg-green-500'
                        : 'bg-brand-green'
                    }`}
                    style={{ width: `${file.progress}%` }}
                  />
                </div>

                {/* Status text */}
                {file.status === 'error' ? (
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-xs text-red-500">
                      {file.error || 'Upload failed'}
                    </p>
                    {file.originalFile && (
                      <button
                        type="button"
                        onClick={() => {
                          setUploadingFiles(prev => prev.filter(f => f.id !== file.id))
                          uploadFile(file.originalFile!)
                        }}
                        className="text-xs text-brand-green hover:underline ml-3 
                                   font-medium flex-shrink-0"
                      >
                        Retry
                      </button>
                    )}
                  </div>
                ) : (
                  <p className={`text-xs mt-1 ${
                    file.status === 'done' ? 'text-green-600' : 'text-gray-400'
                  }`}>
                    {file.status === 'uploading' && `Uploading — ${(file.size / 1024).toFixed(0)}KB`}
                    {file.status === 'done' && 'Upload complete'}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Completed images grid */}
      {completedUrls.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {completedUrls.map((url, index) => {
            const lowerUrl = url.toLowerCase()
            const isVideoUrl = lowerUrl.includes('.mp4') || lowerUrl.includes('.webm') || lowerUrl.includes('.mov') ||
                               lowerUrl.includes('video/mp4') || lowerUrl.includes('video/webm') || lowerUrl.includes('video/quicktime')
            const isHeicUrl = lowerUrl.includes('.heic') || lowerUrl.includes('.heif')
            return (
              <div key={url} className="relative aspect-square rounded-xl overflow-hidden 
                                         group border border-gray-100 bg-gray-50 flex items-center justify-center">
                {isVideoUrl ? (
                  // Video preview — clickable to open lightbox
                  <div
                    className="w-full h-full cursor-pointer"
                    onClick={() => setLightboxUrl(url)}
                    title="Click to view full size"
                  >
                    <video
                      src={url}
                      className="w-full h-full object-contain"
                      muted
                      playsInline
                      onMouseOver={e => (e.currentTarget as HTMLVideoElement).play()}
                      onMouseOut={e => {
                        const v = e.currentTarget as HTMLVideoElement
                        v.pause()
                        v.currentTime = 0
                      }}
                    />
                  </div>
                ) : isHeicUrl ? (
                  // HEIC fallback placeholder — clickable to open lightbox
                  <div
                    className="w-full h-full flex flex-col items-center justify-center cursor-pointer bg-gray-100 text-gray-400 hover:text-brand-green transition-colors"
                    onClick={() => setLightboxUrl(url)}
                    title="Click to view full size"
                  >
                    <ImageIcon size={32} className="mb-2" />
                    <span className="text-xs font-medium uppercase tracking-wider">HEIC</span>
                  </div>
                ) : (
                  // Image preview — clickable to open lightbox
                  <div className="relative w-full h-full">
                    <Image
                      src={url}
                      alt={`Product image ${index + 1}`}
                      fill
                      sizes="200px"
                      className="object-contain cursor-pointer"
                      onClick={() => setLightboxUrl(url)}
                      title="Click to view full size"
                    />
                  </div>
                )}

                {/* First item badge */}
                {index === 0 && (
                  <div className="absolute bottom-1 left-1 bg-brand-green text-white
                                  text-xs px-1.5 py-0.5 rounded font-medium z-10">
                    {isVideoUrl ? 'Video' : 'Main'}
                  </div>
                )}

                {/* Remove button */}
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); removeCompleted(url) }}
                  className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white
                             rounded-full flex items-center justify-center opacity-0
                             group-hover:opacity-100 transition-opacity hover:bg-red-600"
                >
                  <X size={12} />
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* Image Lightbox Modal */}
      {lightboxUrl && (
        <ImageLightbox
          src={lightboxUrl}
          alt="Product media"
          allImages={completedUrls}
          isOpen={true}
          onClose={() => setLightboxUrl(null)}
        />
      )}

      {/* Max reached message */}
      {!hasSpace && (
        <p className="text-xs text-gray-400 text-center py-2">
          Maximum {maxFiles} files reached. Remove one to add another.
        </p>
      )}
    </div>
  )
}
