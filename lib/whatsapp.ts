import { cartDetails, WHATSAPP_NUMBER } from '@/lib/commerce'
import { productLabel } from '@/lib/text'
import type { CartLine, DealerQty, GroupId, Lead, Order } from '@/lib/types'

const GROUP_NAMES: Record<GroupId, string> = {
  masala: 'Masala Agarbatti',
  scented: 'Scented Agarbatti',
  dhoop: 'Dhoop Sticks',
  cup: 'Cup Dhoop',
  pack: '250 g Masala Packs',
  kapoor: 'Kapoor Dani',
  gift: 'Gift Boxes',
}

const QTY_NAMES: Record<DealerQty, string> = {
  under50: 'Under 50 boxes',
  mid: '50–200 boxes',
  high: '200+ boxes',
}

export function whatsappUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

export function talkOnWhatsappUrl(cart: CartLine[], transcript: string[]): string {
  const items = cartDetails(cart)
    .map((item) => `- ${item.product.name} x ${item.qty}`)
    .join('\n')
  const recent = transcript.slice(-4).map((line) => `- ${line}`).join('\n')
  const lines = [
    'Hello Sai Tattva, I would like to talk.',
    items ? `My cart:\n${items}` : 'My cart is empty for now.',
    recent ? `Recent messages from our chat:\n${recent}` : '',
  ].filter(Boolean)
  return whatsappUrl(lines.join('\n\n'))
}

export function cartOrderUrl(cart: CartLine[]): string {
  const items = cartDetails(cart)
    .map((item) => `- ${item.product.name} x ${item.qty}`)
    .join('\n')
  return whatsappUrl(`Hello Sai Tattva, I would like to order:\n${items}`)
}

export function orderShareUrl(order: Order): string {
  const items = order.lines
    .map((line) => `- ${productLabel(line.id, 'en')} x ${line.qty}`)
    .join('\n')
  return whatsappUrl(
    `Sai Tattva order ${order.id}\n${items}\nTotal: ₹${order.total}\nName: ${order.name}`,
  )
}

export function leadShareUrl(lead: Lead): string {
  const groups = lead.groups.map((id) => GROUP_NAMES[id]).join(', ')
  return whatsappUrl(
    [
      'Dealer / bulk enquiry from the Sai Tattva chat',
      `Name: ${lead.name}`,
      `Shop: ${lead.shop}`,
      `Place: ${lead.place}`,
      `Interested in: ${groups}`,
      `Monthly quantity: ${QTY_NAMES[lead.qty]}`,
      `Mobile: ${lead.mobile}`,
    ].join('\n'),
  )
}
