'use client'

import { PRODUCT_BY_ID } from '@/data/products'
import { useChatStore } from '@/lib/store'
import { formatINR, productLabel, resolveText } from '@/lib/text'

export function ReceiptCard({ lines }: { lines: { id: string; qty: number }[] }) {
  const lang = useChatStore((state) => state.lang)
  const priced = lines
    .filter((line) => PRODUCT_BY_ID[line.id])
    .map((line) => ({ ...line, amount: PRODUCT_BY_ID[line.id].price * line.qty }))
  const total = priced.reduce((sum, line) => sum + line.amount, 0)

  return (
    <section className="glass-soft w-full rounded-[18px] p-4">
      <h3 className="text-xs tracking-wider text-sage uppercase">{resolveText({ k: 'addedTitle' }, lang)}</h3>
      <ul className="mt-3 space-y-2 text-bone">
        {priced.map((line) => (
          <li key={line.id} className="flex items-baseline justify-between gap-3">
            <span>
              {productLabel(line.id, lang)} × {line.qty}
            </span>
            <span className="tabular-nums">{formatINR(line.amount)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex items-baseline justify-between border-t border-bone/10 pt-3 text-bone">
        <span>{resolveText({ k: 'total' }, lang)}</span>
        <span className="text-lg tabular-nums">{formatINR(total)}</span>
      </p>
    </section>
  )
}
