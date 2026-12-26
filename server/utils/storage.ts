import { randomUUID } from 'node:crypto'
import { mkdir, writeFile, readFile, unlink } from 'node:fs/promises'
import { resolve, sep, join, extname } from 'node:path'
import { createReadStream, existsSync } from 'node:fs'

export type UploadBucket = 'documents' | 'avatars'

export function getUploadRoot(): string {
  const config = useRuntimeConfig()
  return resolve(process.cwd(), config.uploadDir || './storage/uploads')
}

export function resolveSafeFilePath(bucket: UploadBucket, fileKey: string): string {
  if (!fileKey || fileKey.includes('..') || fileKey.includes('/') || fileKey.includes('\\')) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid file key' })
  }
  const bucketDir = resolve(getUploadRoot(), bucket)
  const target = resolve(bucketDir, fileKey)
  if (!target.startsWith(bucketDir + sep)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid file path' })
  }
  return target
}

export function isPdfMagicBytes(buffer: Buffer): boolean {
  // %PDF-
  return (
    buffer.length >= 5 &&
    buffer[0] === 0x25 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x44 &&
    buffer[3] === 0x46 &&
    buffer[4] === 0x2d
  )
}

export function detectImageExtension(buffer: Buffer): { ext: string; mime: string } | null {
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { ext: '.png', mime: 'image/png' }
  }
  // JPEG: FF D8 FF
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: '.jpg', mime: 'image/jpeg' }
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: '.webp', mime: 'image/webp' }
  }
  return null
}

export function sanitizeOriginalName(name: string): string {
  const base = name.replace(/[^a-zA-Z0-9._-]/g, '_')
  const ext = extname(base).toLowerCase()
  const stem = base.slice(0, base.length - ext.length).slice(0, 180)
  return `${stem || 'file'}${ext}`
}

export async function saveValidatedPdf(data: Buffer, originalName: string) {
  const config = useRuntimeConfig()
  if (data.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'Uploaded file is empty' })
  }
  if (data.length > config.maxPdfSizeBytes) {
    throw createError({
      statusCode: 413,
      statusMessage: `PDF exceeds maximum size of ${Math.round(config.maxPdfSizeBytes / (1024 * 1024))} MB`,
    })
  }
  if (!isPdfMagicBytes(data)) {
    throw createError({ statusCode: 400, statusMessage: 'Only valid PDF files are allowed' })
  }

  const fileKey = `${randomUUID()}.pdf`
  const bucketDir = resolve(getUploadRoot(), 'documents')
  await mkdir(bucketDir, { recursive: true })
  await writeFile(join(bucketDir, fileKey), data)

  return {
    fileKey,
    originalName: sanitizeOriginalName(originalName || 'document.pdf'),
    mimeType: 'application/pdf',
    fileSize: data.length,
  }
}

export async function saveValidatedAvatar(data: Buffer) {
  const config = useRuntimeConfig()
  if (data.length === 0) {
    throw createError({ statusCode: 400, statusMessage: 'Avatar file is empty' })
  }
  if (data.length > config.maxAvatarSizeBytes) {
    throw createError({
      statusCode: 413,
      statusMessage: `Avatar exceeds maximum size of ${Math.round(config.maxAvatarSizeBytes / (1024 * 1024))} MB`,
    })
  }
  const detected = detectImageExtension(data)
  if (!detected) {
    throw createError({ statusCode: 400, statusMessage: 'Avatar must be a valid PNG, JPEG, or WebP image' })
  }

  const fileKey = `${randomUUID()}${detected.ext}`
  const bucketDir = resolve(getUploadRoot(), 'avatars')
  await mkdir(bucketDir, { recursive: true })
  await writeFile(join(bucketDir, fileKey), data)

  return {
    fileKey,
    mimeType: detected.mime,
    fileSize: data.length,
  }
}

export function openStoredFileStream(bucket: UploadBucket, fileKey: string) {
  const fullPath = resolveSafeFilePath(bucket, fileKey)
  if (!existsSync(fullPath)) {
    throw createError({ statusCode: 404, statusMessage: 'Stored file not found' })
  }
  return createReadStream(fullPath)
}

export async function readStoredFileBuffer(bucket: UploadBucket, fileKey: string): Promise<Buffer> {
  const fullPath = resolveSafeFilePath(bucket, fileKey)
  return readFile(fullPath)
}

export async function deleteStoredFileQuietly(bucket: UploadBucket, fileKey: string | null) {
  if (!fileKey) return
  try {
    const fullPath = resolveSafeFilePath(bucket, fileKey)
    await unlink(fullPath)
  } catch {
    // Ignore missing file on cleanup
  }
}
