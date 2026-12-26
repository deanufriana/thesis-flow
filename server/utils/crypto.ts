import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto'

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const derived = scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':')
  if (parts.length !== 2) return false
  const [salt, keyHex] = parts
  if (!salt || !keyHex) return false

  try {
    const keyBuf = Buffer.from(keyHex, 'hex')
    const derived = scryptSync(password, salt, keyBuf.length)
    return keyBuf.length === derived.length && timingSafeEqual(keyBuf, derived)
  } catch {
    return false
  }
}

export function generateOneTimeToken(): { rawToken: string; tokenHash: string } {
  const rawToken = randomBytes(32).toString('hex')
  const tokenHash = hashToken(rawToken)
  return { rawToken, tokenHash }
}

export function hashToken(rawToken: string): string {
  return createHash('sha256').update(rawToken).digest('hex')
}
