import { PRODUCT_BY_ID } from '@/data/products'
import type { CopyKey } from '@/data/copy'
import type { CartLine, Category, Chip } from '@/lib/types'

const AGARBATTI: Category[] = ['masala', 'premium-masala', 'masala-pack', 'scented']
const AGARBATTI_PAIRING = 'kapoor-dani-classic'
const KAPOOR_PAIRING = 'cup-dhoop-premium'

export interface Ritual {
  /** The product the gentle chip leads to. */
  id: string
  label: Chip['label']
}

/**
 * One gentle "complete the ritual" suggestion for a cart, newest line first:
 * agarbatti suggests Kapoor Dani Classic, Kapoor Dani suggests Premium Cup Dhoop, a gift box suggests a second one for family.
 * Nothing is suggested for something already in the cart.
 */
export function ritualFor(lines: CartLine[]): Ritual | null {
  const inCart = new Map(lines.map((line) => [line.id, line.qty]))
  for (const line of lines) {
    const product = PRODUCT_BY_ID[line.id]
    if (!product) continue
    let target: string | null = null
    let label: Chip['label'] | null = null
    if (AGARBATTI.includes(product.category)) target = AGARBATTI_PAIRING
    else if (product.category === 'kapoor-dani') target = KAPOOR_PAIRING
    else if (product.category === 'gift-box' && line.qty < 2) {
      return { id: product.id, label: { k: 'ritualGift' satisfies CopyKey } }
    }
    if (!target || inCart.has(target) || !PRODUCT_BY_ID[target]) continue
    label = { k: 'ritualChip', v: { name: { prod: target } } }
    return { id: target, label }
  }
  return null
}

/** Cart lines with the line that was just touched first. */
export function newestFirst(lines: CartLine[], justAdded?: string): CartLine[] {
  const reversed = [...lines].reverse()
  if (!justAdded) return reversed
  return [...reversed.filter((line) => line.id === justAdded), ...reversed.filter((line) => line.id !== justAdded)]
}
