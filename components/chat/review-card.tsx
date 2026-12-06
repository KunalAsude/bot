'use client'

import type { CopyKey } from '@/data/copy'
import { PRODUCT_BY_ID } from '@/data/products'
import { useChatStore } from '@/lib/store'
import { formatINR, productLabel, resolveText } from '@/lib/text'
import type { Draft, PayMethod } from '@/lib/types'

const PAYMENT_KEY: Record<PayMethod, CopyKey> = { upi: 'payUpi', cod: 'payCod', card: 'payCard' }

export function ReviewCard({ draft }: { draft: Draft }) {
  const lang = useChatStore((state) => state.lang)
  const total = draft.lines.reduce((sum, line) => sum + (PRODUCT_BY_ID[line.id]?.price ?? 0) * line.qty, 0)

  const fields: { label: CopyKey; value: string }[] = [
    { label: 'coName', value: draft.name ?? '' },
    { label: 'coMobile', value: draft.mobile ?? '' },
    { label: 'coAddress', value: draft.address ?? '' },
    { label: 'coPincode', value: draft.pincode ?? '' },
  ]

  return (
    <section className="glass-soft w-full rounded-[18px] p-4 sm:p-5">
      <h3 className="font-display text-xl text-bone italic">{resolveText({ k: 'coReview' }, lang)}</h3>

      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
        {fields.map((field) => (
          <div key={field.label} className="contents">
            <dt className="text-sage">{resolveText({ k: field.label }, lang)}</dt>
            <dd className="text-bone break-words">{field.value}</dd>
          </div>
        ))}
        {draft.payment && (
          <div className="contents">
            <dt className="text-sage">{resolveText({ k: 'coPayment' }, lang)}</dt>
            <dd className="text-bone">{resolveText({ k: PAYMENT_KEY[draft.payment] }, lang)}</dd>
          </div>
        )}
      </dl>

      <ul className="mt-4 space-y-1.5 border-t border-bone/10 pt-3 text-sm text-bone">
        {draft.lines.map((line) => (
          <li key={line.id} className="flex justify-between gap-3">
            <span>
              {productLabel(line.id, lang)} × {line.qty}
            </span>
            <span className="tabular-nums">{formatINR((PRODUCT_BY_ID[line.id]?.price ?? 0) * line.qty)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex justify-between text-bone">
        <span>{resolveText({ k: 'total' }, lang)}</span>
        <span className="tabular-nums">{formatINR(total)}</span>
      </p>
    </section>
  )
}
