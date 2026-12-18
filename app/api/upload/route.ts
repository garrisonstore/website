import { NextResponse } from 'next/server'
import { uploadToCloudinary, getSignedUploadParams } from '@/lib/cloudinary'

// Allow up to 10MB uploads and 60s execution time
export const runtime = 'nodejs'
export const maxDuration = 60

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const bucket = searchParams.get('bucket') || 'products'
    const params = getSignedUploadParams(`garrison-store/${bucket}`)
    return NextResponse.json(params)
  } catch (err: any) {
    console.error('API Upload sign exception:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const folder = (formData.get('bucket') as string) || 'products'

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)
    const isVideo = file.type.startsWith('video/') || /\.(mp4|mov|webm|avi|mkv)$/i.test(file.name)

    const result = await uploadToCloudinary(buffer, {
      folder: `garrison-store/${folder}`,
      resourceType: isVideo ? 'video' : 'image',
    })

    return NextResponse.json({
      publicUrl: result.publicUrl,
      publicId: result.publicId,
      resourceType: result.resourceType,
    })
  } catch (err: any) {
    console.error('API Upload exception:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
