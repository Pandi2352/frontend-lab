/** Resize / compress an image in the browser before uploading. */

export type CompressOptions = {
  /** Longest side in px. Default 1600. */
  maxSize?: number
  /** JPEG / WEBP quality 0–1. Default 0.82. */
  quality?: number
  /** Output type. Default: keep PNG as PNG (transparency), everything else JPEG. */
  type?: 'image/jpeg' | 'image/webp' | 'image/png'
}

/** Returns a smaller File, or the original when it would not get smaller. */
export async function compressImage(file: File, options: CompressOptions = {}): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') return file
  const { maxSize = 1600, quality = 0.82 } = options
  const type = options.type ?? (file.type === 'image/png' ? 'image/png' : 'image/jpeg')

  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  if (!ctx) return file
  if (type === 'image/jpeg') {
    ctx.fillStyle = '#ffffff' // no black background for transparent images
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality))
  if (!blob || blob.size >= file.size) return file
  const ext = type.split('/')[1].replace('jpeg', 'jpg')
  return new File([blob], file.name.replace(/\.[^.]+$/, `.${ext}`), { type, lastModified: file.lastModified })
}
