'use client'

import { ORDER_STATUS_STEPS, orderStatusIndex } from '@/lib/commerce'
import { useChatStore } from '@/lib/store'
import { resolveText } from '@/lib/text'
import type { Order } from '@/lib/types'

export function TimelineCard({ order }: { order: Order }) {
  const lang = useChatStore((state) => state.lang)
  const currentIndex = orderStatusIndex(order, Date.now())

  return (
    <section className="glass-soft w-full rounded-[18px] p-4 sm:p-5">
      <h3 className="font-display text-xl text-bone italic">{resolveText({ k: 'trackTitle', v: { id: order.id } }, lang)}</h3>
      <ol className="mt-4 space-y-3">
        {ORDER_STATUS_STEPS.map((step, index) => {
          const reached = index <= currentIndex
          return (
            <li key={step} className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className={`size-2.5 shrink-0 rounded-full ${reached ? 'bg-ember' : 'bg-bone/20'}`}
              />
              <span className={reached ? 'text-bone' : 'text-sage'}>
                {resolveText({ k: step }, lang)}
                {index === currentIndex && <span className="sr-only"> (current)</span>}
              </span>
            </li>
          )
        })}
      </ol>
      <p className="mt-4 text-xs text-sage">{resolveText({ k: 'trackDemo' }, lang)}</p>
    </section>
  )
}
