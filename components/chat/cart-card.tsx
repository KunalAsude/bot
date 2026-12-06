'use client'

import { sendInput } from '@/lib/chat-actions'
import { cartDetails, cartSubtotal, FREE_SHIPPING_ABOVE } from '@/lib/commerce'
import { useCartStore, useChatStore } from '@/lib/store'
import { formatINR, productLabel, resolveText } from '@/lib/text'
import { cartOrderUrl } from '@/lib/whatsapp'

export function CartCard() {
  const lang = useChatStore((state) => state.lang)
  const busy = useChatStore((state) => state.busy)
  const lines = useCartStore((state) => state.cart)
  const setQty = useCartStore((state) => state.setQty)
  const removeLine = useCartStore((state) => state.removeLine)

  const rows = cartDetails(lines)
  if (rows.length === 0) {
    return (
      <section className="glass-soft w-full rounded-[18px] p-4 text-sage">{resolveText({ k: 'cartEmpty' }, lang)}</section>
    )
  }

  const subtotal = cartSubtotal(lines)
  const remainingForFreeShipping = FREE_SHIPPING_ABOVE - subtotal

  return (
    <section className="glass-soft w-full rounded-[18px] p-4 sm:p-5">
      <h3 className="font-display text-xl text-bone italic">{resolveText({ k: 'yourCart' }, lang)}</h3>

      <ul className="mt-3 divide-y divide-bone/10">
        {rows.map(({ product, qty, amount }) => (
          <li key={product.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="text-bone">{productLabel(product.id, lang)}</p>
              <p className="text-sm text-sage">{formatINR(amount)}</p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label={resolveText({ k: 'decrease' }, lang)}
                onClick={() => setQty(product.id, qty - 1)}
                className="grid size-11 place-items-center rounded-full border border-bone/15 text-bone focus-visible:outline-2 focus-visible:outline-ember"
              >
                −
              </button>
              <span className="w-8 text-center tabular-nums text-bone">{qty}</span>
              <button
                type="button"
                aria-label={resolveText({ k: 'increase' }, lang)}
                onClick={() => setQty(product.id, qty + 1)}
                className="grid size-11 place-items-center rounded-full border border-bone/15 text-bone focus-visible:outline-2 focus-visible:outline-ember"
              >
                +
              </button>
              <button
                type="button"
                onClick={() => removeLine(product.id)}
                className="min-h-11 px-2 text-sm text-sage underline-offset-4 hover:text-ember hover:underline focus-visible:outline-2 focus-visible:outline-ember"
              >
                {resolveText({ k: 'remove' }, lang)}
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-2 flex items-baseline justify-between text-bone">
        <span>{resolveText({ k: 'subtotal' }, lang)}</span>
        <span className="text-lg">{formatINR(subtotal)}</span>
      </div>
      <p className="mt-1 text-sm text-sage">
        {remainingForFreeShipping > 0
          ? resolveText({ k: 'freeShipAdd', v: { amount: formatINR(remainingForFreeShipping) } }, lang)
          : resolveText({ k: 'freeShipDone' }, lang)}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-sage">{resolveText({ k: 'pairing' }, lang)}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => void sendInput({ kind: 'action', action: { t: 'checkout' } }, resolveText({ k: 'checkout' }, lang))}
          className="min-h-11 rounded-full bg-ember px-5 text-sm font-medium text-ink focus-visible:outline-2 focus-visible:outline-bone disabled:opacity-50"
        >
          {resolveText({ k: 'checkout' }, lang)}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            void sendInput(
              { kind: 'action', action: { t: 'start', topic: 'explore' } },
              resolveText({ k: 'continueShopping' }, lang),
            )
          }
          className="min-h-11 rounded-full border border-bone/15 px-5 text-sm text-bone hover:border-ember/60 focus-visible:outline-2 focus-visible:outline-ember disabled:opacity-50"
        >
          {resolveText({ k: 'continueShopping' }, lang)}
        </button>
        <a
          href={cartOrderUrl(lines)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center rounded-full border border-bone/15 px-5 text-sm text-bone hover:border-ember/60 focus-visible:outline-2 focus-visible:outline-ember"
        >
          {resolveText({ k: 'orderWhatsapp' }, lang)}
        </a>
      </div>
    </section>
  )
}
