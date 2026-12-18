import crypto from 'crypto'
import { after, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { formatNok, getPartPrefix, POSTEN_SHIPPING_NOK, type Product } from '@/lib/webshop'
import { WEBSHOP_PASSWORD_PROTECTED } from '@/lib/webshop-config'
import { isWebshopUnlocked } from '@/lib/webshop-auth'
import { getProductsByIds } from '@/sanity/lib/client'

interface CheckoutItem {
  productId: string
  productCode: string
  title: string
  price: number
  quantity: number
}

interface CheckoutCustomer {
  name: string
  email: string
  phone: string
  address: string
  postalCode: string
  city: string
  note?: string
}

type ShippingMethod = 'pickup' | 'posten'

const SHIPPING_OPTIONS: Record<ShippingMethod, { label: string; price: number }> = {
  pickup: { label: 'Henting på løp / hos B-Zero', price: 0 },
  posten: { label: 'Pakke med sporing (Posten/Bring)', price: POSTEN_SHIPPING_NOK },
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export async function POST(req: Request) {
  try {
    if (WEBSHOP_PASSWORD_PROTECTED && !(await isWebshopUnlocked())) {
      return NextResponse.json({ error: 'Ikke autorisert' }, { status: 401 })
    }

    const body = await req.json()
    const rawItems: Array<{ productId?: unknown; quantity?: unknown }> = Array.isArray(body.items) ? body.items : []
    const customer: CheckoutCustomer | undefined = body.customer
    const shippingMethod: ShippingMethod = body.shippingMethod === 'posten' ? 'posten' : 'pickup'

    if (rawItems.length === 0 || rawItems.length > 50) {
      return NextResponse.json({ error: 'Ugyldig antall varelinjer i handlekurven' }, { status: 400 })
    }

    const name = typeof customer?.name === 'string' ? customer.name.trim().slice(0, 120) : ''
    const email = typeof customer?.email === 'string' ? customer.email.trim().slice(0, 160) : ''
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Gyldig navn og e-post er påkrevd' }, { status: 400 })
    }

    // Slå opp autoritative priser og produktdata fra Sanity (aldri stol på pris fra klient)
    const requestedIds = Array.from(
      new Set(rawItems.map((r) => r.productId).filter((id): id is string => typeof id === 'string'))
    )
    const sanityProducts: Pick<Product, '_id' | 'productCode' | 'title' | 'price' | 'inStock'>[] =
      await getProductsByIds(requestedIds)
    const productMap = new Map(sanityProducts.map((p) => [p._id, p]))

    const items: CheckoutItem[] = []
    for (const raw of rawItems) {
      if (typeof raw.productId !== 'string') {
        return NextResponse.json({ error: 'Ugyldig produkt-ID' }, { status: 400 })
      }
      const product = productMap.get(raw.productId)
      if (!product) {
        return NextResponse.json({ error: 'Et produkt i handlekurven finnes ikke lenger' }, { status: 400 })
      }
      const qty = Number(raw.quantity)
      if (!Number.isInteger(qty) || qty < 1 || qty > 99) {
        return NextResponse.json({ error: 'Ugyldig antall på vare' }, { status: 400 })
      }
      items.push({
        productId: product._id,
        productCode: product.productCode,
        title: product.title,
        price: product.price,
        quantity: qty,
      })
    }

    const safeCustomer: CheckoutCustomer = {
      name,
      email,
      phone: typeof customer?.phone === 'string' ? customer.phone.trim().slice(0, 40) : '',
      address: typeof customer?.address === 'string' ? customer.address.trim().slice(0, 200) : '',
      postalCode: typeof customer?.postalCode === 'string' ? customer.postalCode.trim().slice(0, 20) : '',
      city: typeof customer?.city === 'string' ? customer.city.trim().slice(0, 80) : '',
      note: typeof customer?.note === 'string' ? customer.note.trim().slice(0, 500) : undefined,
    }

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const shipping = SHIPPING_OPTIONS[shippingMethod]
    const total = subtotal + shipping.price
    const mvaAmount = Math.round(total - total / 1.25)

    const year = new Date().getFullYear()
    const rand = crypto.randomInt(1000, 10000)
    const orderId = `BZ-${year}-${rand}`

    const hasEcuItem = items.some((i) => getPartPrefix(i.productCode) === '40')

    const itemRowsHtml = items
      .map(
        (item) => `
          <tr>
            <td style="padding: 10px 8px; border-bottom: 1px solid #e5e5e5; font-family: monospace; font-size: 12px; color: #525252;">${escapeHtml(item.productCode)}</td>
            <td style="padding: 10px 8px; border-bottom: 1px solid #e5e5e5; font-size: 14px; color: #171717;">${escapeHtml(item.title)}</td>
            <td style="padding: 10px 8px; border-bottom: 1px solid #e5e5e5; font-size: 14px; text-align: center; color: #171717;">${Number(item.quantity)}</td>
            <td style="padding: 10px 8px; border-bottom: 1px solid #e5e5e5; font-size: 14px; text-align: right; font-weight: 600; color: #171717;">${escapeHtml(formatNok(Number(item.price) * Number(item.quantity)))}</td>
          </tr>
        `
      )
      .join('')

    const ecuNoticeHtml = hasEcuItem
      ? `
        <div style="margin-top: 20px; padding: 14px 16px; background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; font-size: 13px; color: #78350f;">
          <strong>Viktig angående ECU-programmering:</strong><br/>
          Bilens motorstyreenhet sendes til RPC v/ Jon Renstrøm, Myrveien 10, 1793 Tistedal med startnummer, chassisnummer, biltype, årsmodell og opplysning om gasswire eller elektronisk spjeld.
        </div>
      `
      : ''

    const receiptHtml = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #171717; background: #ffffff; padding: 24px;">
        <div style="border-bottom: 4px solid #FF1E00; padding-bottom: 16px; margin-bottom: 24px;">
          <p style="margin: 0; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: #FF1E00;">
            Testordre — Simulerer Vipps Checkout
          </p>
          <h1 style="margin: 6px 0 0; font-size: 22px; text-transform: uppercase; letter-spacing: 0.04em;">
            Ordrebekreftelse ${escapeHtml(orderId)}
          </h1>
        </div>

        <p style="font-size: 14px; line-height: 1.6; color: #404040;">
          Hei ${escapeHtml(safeCustomer.name)},<br/>
          Takk for din bestilling hos <strong>B-Zero Webshop</strong>! Her er kvitteringen for ordren din.
        </p>

        <table style="width: 100%; border-collapse: collapse; margin-top: 20px;">
          <thead>
            <tr style="background: #f5f5f5; text-align: left; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #525252;">
              <th style="padding: 10px 8px;">Kode</th>
              <th style="padding: 10px 8px;">Produkt</th>
              <th style="padding: 10px 8px; text-align: center;">Antall</th>
              <th style="padding: 10px 8px; text-align: right;">Sum</th>
            </tr>
          </thead>
          <tbody>
            ${itemRowsHtml}
          </tbody>
        </table>

        <div style="margin-top: 16px; padding: 14px 16px; background: #fafafa; border-radius: 10px; font-size: 14px;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 6px; color: #525252;">
            <span>Frakt (${escapeHtml(shipping.label)}):</span>
            <span style="float: right;">${escapeHtml(formatNok(shipping.price))}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 6px; color: #525252;">
            <span>Herav 25 % MVA:</span>
            <span style="float: right;">${escapeHtml(formatNok(mvaAmount))}</span>
          </div>
          <div style="display: flex; justify-content: space-between; padding-top: 8px; border-top: 1px solid #e5e5e5; font-size: 16px; font-weight: 700;">
            <span>Totalt betalt:</span>
            <span style="float: right;">${escapeHtml(formatNok(total))}</span>
          </div>
        </div>

        <div style="margin-top: 20px; font-size: 13px; color: #404040; line-height: 1.6;">
          <strong>Leveringsinformasjon:</strong><br/>
          ${escapeHtml(safeCustomer.name)}<br/>
          ${safeCustomer.address ? `${escapeHtml(safeCustomer.address)}<br/>` : ''}
          ${safeCustomer.postalCode || safeCustomer.city ? `${escapeHtml(safeCustomer.postalCode)} ${escapeHtml(safeCustomer.city)}<br/>` : ''}
          Tlf: ${escapeHtml(safeCustomer.phone || 'Ikke oppgitt')}
          ${safeCustomer.note ? `<br/><strong>Merknad:</strong> ${escapeHtml(safeCustomer.note)}` : ''}
        </div>

        ${ecuNoticeHtml}

        <p style="margin-top: 28px; padding-top: 16px; border-top: 1px solid #e5e5e5; font-size: 12px; color: #737373;">
          Spørsmål om ordren? Svar på denne e-posten eller kontakt oss på webshop@bzero.no.
        </p>
      </div>
    `

    let emailSent = false
    let emailError: string | undefined

    if (!process.env.RESEND_API_KEY) {
      emailError = 'RESEND_API_KEY mangler i miljøvariabler (.env.local)'
    } else {
      const resend = new Resend(process.env.RESEND_API_KEY)
      const fromAddress = process.env.RESEND_FROM_WEBSHOP || 'B-Zero Webshop <webshop@bzero.no>'

      const { error } = await resend.emails.send({
        from: fromAddress,
        to: [safeCustomer.email],
        replyTo: 'webshop@bzero.no',
        subject: `Ordrebekreftelse ${orderId} — B-Zero Webshop (Test)`,
        html: receiptHtml,
      })

      if (error) {
        emailError = error.message
      } else {
        emailSent = true
      }

      // Send kopi til webshop-admin i bakgrunnen slik at kundens svar ikke forsinkes
      const webshopOrderEmail = process.env.WEBSHOP_ORDER_EMAIL || 'webshop@bzero.no'
      if (emailSent && webshopOrderEmail.toLowerCase() !== safeCustomer.email.toLowerCase()) {
        after(async () => {
          await resend.emails
            .send({
              from: fromAddress,
              to: [webshopOrderEmail],
              replyTo: safeCustomer.email,
              subject: `[Ny testordre] ${orderId} — ${safeCustomer.name} (${formatNok(total)})`,
              html: receiptHtml,
            })
            .catch(() => {})
        })
      }
    }

    return NextResponse.json({
      ok: true,
      orderId,
      total,
      shippingCost: shipping.price,
      shippingLabel: shipping.label,
      mvaAmount,
      emailSent,
      emailError,
    })
  } catch (err) {
    console.error('Checkout error:', err)
    return NextResponse.json({ error: 'Kunne ikke behandle testordren' }, { status: 500 })
  }
}
