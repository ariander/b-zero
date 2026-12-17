import crypto from 'crypto'
import { NextResponse } from 'next/server'
import {
  WEBSHOP_COOKIE_NAME,
  getWebshopPassword,
  getWebshopToken,
} from '@/lib/webshop-auth'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const submitted = typeof body.password === 'string' ? body.password.trim() : ''
    const expected = getWebshopPassword()

    const a = crypto.createHash('sha256').update(submitted).digest()
    const b = crypto.createHash('sha256').update(expected).digest()

    if (!crypto.timingSafeEqual(a, b)) {
      return NextResponse.json({ error: 'Feil passord' }, { status: 401 })
    }

    const res = NextResponse.json({ ok: true })
    res.cookies.set(WEBSHOP_COOKIE_NAME, getWebshopToken(expected), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 14, // 14 dager
    })
    return res
  } catch {
    return NextResponse.json({ error: 'Ugyldig forespørsel' }, { status: 400 })
  }
}
