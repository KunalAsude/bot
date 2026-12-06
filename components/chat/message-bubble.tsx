import { ArrowUpRight } from 'lucide-react'
import { CartCard } from '@/components/chat/cart-card'
import { DetailCard } from '@/components/chat/detail-card'
import { GroupTiles } from '@/components/chat/group-tiles'
import { LeadCard } from '@/components/chat/lead-card'
import { OrderCard } from '@/components/chat/order-card'
import { ProductCarousel } from '@/components/chat/product-card'
import { ReceiptCard } from '@/components/chat/receipt-card'
import { ReviewCard } from '@/components/chat/review-card'
import { SmokeText } from '@/components/chat/smoke-text'
import { TimelineCard } from '@/components/chat/timeline-card'
import { resolveText } from '@/lib/text'
import type { ChatMessage, Lang } from '@/lib/types'

type MessageBubbleProps = {
  message: ChatMessage
  lang: Lang
  /** Newly arrived (not restored from the session), so it may animate in. */
  animate: boolean
  /** The opening greeting, shown larger. */
  lead?: boolean
}

export function MessageBubble({ message, lang, animate, lead = false }: MessageBubbleProps) {
  const { body } = message

  if (message.role === 'user') {
    return (
      <p className="user-line max-w-[82%] text-right font-display text-[1.3rem] leading-snug text-bone/75 italic sm:text-[1.45rem]">
        {body.kind === 'text' ? resolveText(body.text, lang) : null}
      </p>
    )
  }

  switch (body.kind) {
    case 'text':
      return (
        <SmokeText
          text={resolveText(body.text, lang)}
          animate={animate}
          className={
            lead
              ? 'smoke-copy max-w-[34ch] font-display text-[clamp(1.6rem,5.2vw,2.3rem)] leading-[1.18] text-bone'
              : 'smoke-copy max-w-[52ch] text-[1.02rem] leading-[1.7] text-pretty text-bone/90 sm:text-[1.07rem]'
          }
        />
      )
    case 'list':
      return (
        <ul className="smoke-copy max-w-[52ch] space-y-2.5 text-[1.02rem] leading-relaxed text-bone/90">
          {body.items.map((item, index) => (
            <li key={index} className="flex gap-3">
              <span aria-hidden="true" className="mt-[0.7em] size-1 shrink-0 rounded-full bg-ember/80" />
              <span>{resolveText(item, lang)}</span>
            </li>
          ))}
        </ul>
      )
    case 'link':
      return (
        <a
          href={body.url}
          target="_blank"
          rel="noopener noreferrer"
          className="smoke-copy group inline-flex min-h-11 items-center gap-2 text-bone underline decoration-bone/30 underline-offset-[6px] transition-colors hover:text-ember hover:decoration-ember focus-visible:outline-2 focus-visible:outline-ember"
        >
          {resolveText(body.label, lang)}
          <ArrowUpRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      )
    case 'groups':
      return <GroupTiles />
    case 'products':
      return <ProductCarousel items={body.items} lang={lang} />
    case 'detail':
      return <DetailCard id={body.id} />
    case 'receipt':
      return <ReceiptCard lines={body.lines} />
    case 'cart':
      return <CartCard />
    case 'review':
      return <ReviewCard draft={body.draft} />
    case 'done':
      return <OrderCard order={body.order} />
    case 'timeline':
      return <TimelineCard order={body.order} />
    case 'lead':
      return <LeadCard lead={body.lead} />
  }
}
