'use client'

import { PRODUCT_BY_ID } from '@/data/products'
import { orderShareUrl } from '@/lib/whatsapp'
import { useChatStore } from '@/lib/store'
import { formatINR, productLabel, resolveText } from '@/lib/text'
import type { Order } from '@/lib/types'

export function OrderCard({ order }: { order: Order }) {
  const lang = useChatStore((state) => state.lang)

  return (
    <section className="glass-soft w-full rounded-[18px] p-4 sm:p-5">
      <h3 className="font-display text-xl text-bone italic">{resolveText({ k: 'coConfirmed' }, lang)}</h3>
      <p className="mt-2 text-sm leading-relaxed text-bone/90">{resolveText({ k: 'thankYou' }, lang)}</p>

      <p className="mt-3 text-sm text-sage">
        {resolveText({ k: 'orderId' }, lang)}: <span className="font-mono text-bone">{order.id}</span>
      </p>

      <ul className="mt-3 space-y-1.5 border-t border-bone/10 pt-3 text-sm text-bone">
        {order.lines
          .filter((line) => PRODUCT_BY_ID[line.id])
          .map((line) => (
            <li key={line.id} className="flex justify-between gap-3">
              <span>
                {productLabel(line.id, lang)} × {line.qty}
              </span>
              <span className="tabular-nums">{formatINR(line.unit * line.qty)}</span>
            </li>
          ))}
      </ul>
      <p className="mt-3 flex justify-between text-bone">
        <span>{resolveText({ k: 'total' }, lang)}</span>
        <span className="tabular-nums">{formatINR(order.total)}</span>
      </p>
      <p className="mt-2 text-sm text-sage">{resolveText({ k: 'delivery' }, lang)}</p>

      <a
        href={orderShareUrl(order)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex min-h-11 items-center rounded-full border border-bone/15 px-5 text-sm text-bone hover:border-ember/60 focus-visible:outline-2 focus-visible:outline-ember"
      >
        {resolveText({ k: 'shareWhatsapp' }, lang)}
      </a>
    </section>
  )
}
