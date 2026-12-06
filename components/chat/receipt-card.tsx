'use client'

import { FreeShipNudge } from '@/components/chat/free-ship-nudge'
import { PRODUCT_BY_ID } from '@/data/products'
import { useState } from 'react'
import { useChatStore, useFxStore } from '@/lib/store'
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
          <ReceiptLine key={`${line.id}-${line.qty}`} label={`${productLabel(line.id, lang)} × ${line.qty}`} amount={line.amount} />
        ))}
      </ul>
      <p className="mt-3 flex items-baseline justify-between border-t border-bone/10 pt-3 text-bone">
        <span>{resolveText({ k: 'total' }, lang)}</span>
        <span className="text-lg tabular-nums">{formatINR(total)}</span>
      </p>
      <FreeShipNudge />
    </section>
  )
}

/** A line that was just added glows warmly for a moment; lines restored from an earlier visit stay calm. */
function ReceiptLine({ label, amount }: { label: string; amount: number }) {
  const [fresh] = useState(() => Date.now() - useFxStore.getState().lastAddAt < 4000)
  return (
    <li className={`-mx-2 flex items-baseline justify-between gap-3 rounded-lg px-2 ${fresh ? 'receipt-flash' : ''}`}>
      <span>{label}</span>
      <span className="tabular-nums">{formatINR(amount)}</span>
    </li>
  )
}
