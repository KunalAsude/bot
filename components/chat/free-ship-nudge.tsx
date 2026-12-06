'use client'

import { cartSubtotal, FREE_SHIPPING_ABOVE } from '@/lib/commerce'
import { useCartStore, useChatStore } from '@/lib/store'
import { formatINR, resolveText } from '@/lib/text'

/** "Add ₹X more for free delivery" with a thin progress line. Shows nothing for an empty cart. */
export function FreeShipNudge() {
  const lang = useChatStore((state) => state.lang)
  const lines = useCartStore((state) => state.cart)
  const subtotal = cartSubtotal(lines)
  if (subtotal <= 0) return null
  const remaining = FREE_SHIPPING_ABOVE - subtotal
  const progress = Math.min(1, subtotal / FREE_SHIPPING_ABOVE)

  return (
    <div className="mt-2">
      <p className="text-sm text-sage">
        {remaining > 0
          ? resolveText({ k: 'freeShipLine', v: { amount: formatINR(remaining) } }, lang)
          : resolveText({ k: 'freeShipDone' }, lang)}
      </p>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={FREE_SHIPPING_ABOVE} aria-valuenow={Math.min(subtotal, FREE_SHIPPING_ABOVE)} className="mt-1.5 h-px w-full bg-bone/10">
        <div className="h-px origin-left bg-ember transition-transform duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)]" style={{ transform: `scaleX(${progress})` }} />
      </div>
    </div>
  )
}
