'use client'

import type { CopyKey } from '@/data/copy'
import { GROUPS } from '@/data/products'
import { useChatStore } from '@/lib/store'
import { resolveText } from '@/lib/text'
import type { DealerQty, Lead } from '@/lib/types'
import { leadShareUrl } from '@/lib/whatsapp'

const QTY_KEY: Record<DealerQty, CopyKey> = {
  under50: 'dealerQtyUnder',
  mid: 'dealerQtyMid',
  high: 'dealerQtyHigh',
}

export function LeadCard({ lead }: { lead: Lead }) {
  const lang = useChatStore((state) => state.lang)
  const groupLabels = lead.groups
    .map((id) => GROUPS.find((group) => group.id === id))
    .filter((group): group is (typeof GROUPS)[number] => Boolean(group))
    .map((group) => resolveText({ k: group.labelKey }, lang))
    .join(', ')

  return (
    <section className="glass-soft w-full rounded-[18px] p-4 sm:p-5">
      <h3 className="font-display text-xl text-bone italic">{resolveText({ k: 'leadTitle' }, lang)}</h3>
      <dl className="mt-3 space-y-1.5 text-sm text-bone">
        <div>
          <dt className="sr-only">{resolveText({ k: 'coName' }, lang)}</dt>
          <dd>{lead.name}</dd>
        </div>
        <div>
          <dt className="sr-only">{resolveText({ k: 'dealerShop' }, lang)}</dt>
          <dd>
            {lead.shop} · {lead.place}
          </dd>
        </div>
        <div>
          <dt className="sr-only">{resolveText({ k: 'dealerProducts' }, lang)}</dt>
          <dd className="text-sage">{groupLabels}</dd>
        </div>
        <div>
          <dt className="sr-only">{resolveText({ k: 'dealerQty' }, lang)}</dt>
          <dd className="text-sage">{resolveText({ k: QTY_KEY[lead.qty] }, lang)}</dd>
        </div>
        <div>
          <dt className="sr-only">{resolveText({ k: 'coMobile' }, lang)}</dt>
          <dd className="tabular-nums">{lead.mobile}</dd>
        </div>
      </dl>
      <p className="mt-3 text-sm text-bone/90">{resolveText({ k: 'dealerThanks' }, lang)}</p>
      <a
        href={leadShareUrl(lead)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex min-h-11 items-center rounded-full border border-bone/15 px-5 text-sm text-bone hover:border-ember/60 focus-visible:outline-2 focus-visible:outline-ember"
      >
        {resolveText({ k: 'sendWhatsapp' }, lang)}
      </a>
    </section>
  )
}
