import { PRODUCT_BY_ID } from '@/data/products'

export interface SmokeTint {
  /** Multiplies the smoke colour; values stay within a few percent of 1 so the shift is barely noticeable. */
  rgb: [number, number, number]
  density: number
}

export const NEUTRAL_TINT: SmokeTint = { rgb: [1, 1, 1], density: 1 }

const BLUSH: SmokeTint = { rgb: [1, 0.93, 0.95], density: 1 }
const LILAC: SmokeTint = { rgb: [0.95, 0.93, 1], density: 1 }
const SAND: SmokeTint = { rgb: [1, 0.95, 0.86], density: 1 }
const DENSE_GREY: SmokeTint = { rgb: [0.9, 0.91, 0.92], density: 1.12 }

/** Rose leans blush, lavender lilac, chandan warm sand, loban and oudh slightly denser and greyer. */
export function smokeTintFor(productId: string | null): SmokeTint {
  const product = productId ? PRODUCT_BY_ID[productId] : undefined
  if (!product) return NEUTRAL_TINT
  const key = `${product.id} ${product.notes.join(' ')}`.toLowerCase()
  if (/rose|gulab/.test(key)) return BLUSH
  if (/lavender/.test(key)) return LILAC
  if (/chandan|sandal/.test(key)) return SAND
  if (/loban|oudh|oud/.test(key)) return DENSE_GREY
  return NEUTRAL_TINT
}
