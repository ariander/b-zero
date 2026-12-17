import crypto from 'crypto'
import { cookies } from 'next/headers'

export const WEBSHOP_COOKIE_NAME = 'bzero_webshop_access'

export function getWebshopPassword(): string {
  return process.env.WEBSHOP_ACCESS_PASSWORD || 'bzero-test'
}

export function getWebshopToken(password: string = getWebshopPassword()): string {
  return crypto
    .createHash('sha256')
    .update(`bzero-webshop:${password}`)
    .digest('hex')
}

export async function isWebshopUnlocked(): Promise<boolean> {
  const cookieStore = await cookies()
  const token = cookieStore.get(WEBSHOP_COOKIE_NAME)?.value
  if (!token) return false

  const expected = getWebshopToken()
  if (token.length !== expected.length) return false

  return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expected))
}
