import { PRODUCT_BY_ID } from '@/data/products'
import type { CartLine, Lead, Order, PricedLine, Product } from '@/lib/types'

export const MAX_QTY = 99
export const FREE_SHIPPING_ABOVE = 999
export const WHATSAPP_NUMBER = '918888700707'

const ORDER_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function createOrderId(random: () => number = Math.random): string {
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += ORDER_ALPHABET[Math.floor(random() * ORDER_ALPHABET.length)]
  }
  return `ST-${code}`
}

export function clampQty(qty: number): number {
  return Math.min(MAX_QTY, Math.max(1, Math.floor(qty)))
}

export function priceLines(lines: CartLine[]): PricedLine[] {
  return lines.flatMap((line) => {
    const product = PRODUCT_BY_ID[line.id]
    return product ? [{ id: line.id, qty: line.qty, unit: product.price }] : []
  })
}

export function linesTotal(lines: { qty: number; unit: number }[]): number {
  return lines.reduce((sum, line) => sum + line.qty * line.unit, 0)
}

export function cartDetails(lines: CartLine[]): { product: Product; qty: number; amount: number }[] {
  return lines.flatMap((line) => {
    const product = PRODUCT_BY_ID[line.id]
    return product
      ? [{ product, qty: line.qty, amount: product.price * line.qty }]
      : []
  })
}

export function cartSubtotal(lines: CartLine[]): number {
  return cartDetails(lines).reduce((sum, item) => sum + item.amount, 0)
}

export function discountPercent(price: number, mrp: number): number {
  return Math.round((1 - price / mrp) * 100)
}

export const ORDER_STATUS_STEPS = ['stConfirmed', 'stPacked', 'stShipped', 'stDelivered'] as const

export function orderStatusIndex(order: Order, now: number): number {
  const hours = (now - order.createdAt) / 3_600_000
  if (hours < 12) return 0
  if (hours < 24) return 1
  if (hours < 72) return 2
  return 3
}

export function isValidOrderId(value: string): boolean {
  return /^ST-[A-Z0-9]{6}$/.test(value)
}
