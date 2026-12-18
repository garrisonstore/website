import crypto from 'crypto'

export interface CloudinaryUploadResult {
  publicUrl: string
  publicId: string
  resourceType: 'image' | 'video' | 'raw' | 'auto'
  format?: string
  width?: number
  height?: number
}

function getCloudinaryConfig() {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      'Missing Cloudinary configuration. Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.'
    )
  }

  return { cloudName, apiKey, apiSecret }
}

function signParams(params: Record<string, string>, apiSecret: string): string {
  const sorted = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&')

  return crypto
    .createHash('sha1')
    .update(`${sorted}${apiSecret}`)
    .digest('hex')
}

/**
 * Generate signed parameters for direct browser-to-Cloudinary uploads.
 * Keeps API secret on the server while bypassing Vercel's 4.5 MB body limit.
 */
export function getSignedUploadParams(folder = 'garrison-store/products') {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig()
  const timestamp = Math.floor(Date.now() / 1000).toString()
  const signature = signParams({ folder, timestamp }, apiSecret)

  return {
    cloudName,
    apiKey,
    timestamp,
    folder,
    signature,
  }
}

/**
 * Upload a file buffer (image or video) to Cloudinary using the signed Upload API.
 */
export async function uploadToCloudinary(
  buffer: Buffer,
  options: {
    folder?: string
    resourceType?: 'image' | 'video' | 'raw' | 'auto'
    publicId?: string
    fileName?: string
  } = {}
): Promise<CloudinaryUploadResult> {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig()
  const { folder = 'garrison-store', resourceType = 'auto', publicId, fileName = 'upload' } = options

  const timestamp = Math.floor(Date.now() / 1000).toString()
  const paramsToSign: Record<string, string> = {
    folder,
    timestamp,
    ...(publicId ? { public_id: publicId } : {}),
  }

  const signature = signParams(paramsToSign, apiSecret)

  const formData = new FormData()
  formData.append('file', new Blob([new Uint8Array(buffer)]), fileName)
  formData.append('api_key', apiKey)
  formData.append('timestamp', timestamp)
  formData.append('folder', folder)
  formData.append('signature', signature)
  if (publicId) {
    formData.append('public_id', publicId)
  }

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`,
    {
      method: 'POST',
      body: formData,
    }
  )

  const data = await response.json()
  if (!response.ok) {
    throw new Error(data?.error?.message || 'Cloudinary upload failed')
  }

  return {
    publicUrl: data.secure_url,
    publicId: data.public_id,
    resourceType: data.resource_type,
    format: data.format,
    width: data.width,
    height: data.height,
  }
}

/**
 * Delete an asset from Cloudinary by publicId.
 */
export async function deleteFromCloudinary(
  publicId: string,
  resourceType: 'image' | 'video' | 'raw' = 'image'
) {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig()
  const timestamp = Math.floor(Date.now() / 1000).toString()
  const signature = signParams({ public_id: publicId, timestamp }, apiSecret)

  const formData = new FormData()
  formData.append('public_id', publicId)
  formData.append('api_key', apiKey)
  formData.append('timestamp', timestamp)
  formData.append('signature', signature)

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/destroy`,
    {
      method: 'POST',
      body: formData,
    }
  )

  return response.json()
}
