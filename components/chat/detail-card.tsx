'use client'

import { PackVisual } from '@/components/chat/product-card'
import { PRODUCT_BY_ID } from '@/data/products'
import type { CopyKey } from '@/data/copy'
import { sendInput } from '@/lib/chat-actions'
import { useChatStore } from '@/lib/store'
import { formatINR, productName, resolveText } from '@/lib/text'
import type { Occasion } from '@/lib/types'

const OCCASION_KEY: Record<Occasion, CopyKey> = {
  pooja: 'occPooja',
  meditation: 'occMeditation',
  home: 'occHome',
  gifting: 'occGifting',
}

export function DetailCard({ id }: { id: string }) {
  const lang = useChatStore((state) => state.lang)
  const busy = useChatStore((state) => state.busy)
  const product = PRODUCT_BY_ID[id]
  if (!product) return null

  const name = productName(product, lang)
  const uses = product.occasions.map((occasion) => resolveText({ k: OCCASION_KEY[occasion] }, lang)).join(', ')

  return (
    <article className="glass-soft w-full rounded-[18px] p-4 sm:p-5">
      <div className="flex gap-4">
        <div className="w-24 shrink-0">
          <PackVisual product={product} lang={lang} />
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <h3 className="font-display text-2xl text-bone italic">{resolveText({ prod: id, long: true }, lang)}</h3>
          <p className="text-sm leading-relaxed text-bone/90">{resolveText({ k: 'detailIntro', v: { name } }, lang)}</p>
        </div>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-bone/90">{product.description}</p>
      <ul className="mt-3 space-y-1 text-sm text-sage">
        <li>{resolveText({ k: 'detailBest', v: { uses } }, lang)}</li>
        <li>{resolveText({ k: 'detailBurn', v: { time: product.burnTime } }, lang)}</li>
      </ul>

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-lg text-bone">{formatINR(product.price)}</p>
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            void sendInput(
              { kind: 'action', action: { t: 'add', id } },
              resolveText({ k: 'echoAdd', v: { name } }, lang),
            )
          }
          className="min-h-11 rounded-full bg-bone px-5 text-sm font-medium text-ink transition-colors duration-500 hover:bg-ember focus-visible:outline-2 focus-visible:outline-ember disabled:opacity-50"
        >
          {resolveText({ k: 'addToCart' }, lang)}
        </button>
      </div>
    </article>
  )
}
