'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import { useChatStore } from '@/lib/store'

import type { CSSProperties } from 'react'
import { PRODUCT_BY_ID, TYPE_KEY } from '@/data/products'
import { packContents, packNumber, packShape, packStyle } from '@/lib/pack-style'
import { discountPercent } from '@/lib/commerce'
import { sendInput } from '@/lib/chat-actions'
import { formatINR, productName, resolveText } from '@/lib/text'
import type { Lang, Product, ProductItem } from '@/lib/types'

/** A typographic render of the product's pack: its own paper colour, a number, sticks peeking out of tall packs. */
export function PackVisual({ product, lang }: { product: Product; lang: Lang }) {
  const style = packStyle(product)
  const shape = packShape(product)
  return (
    <div
      aria-hidden="true"
      className="pack-scene relative flex aspect-[4/5] items-end justify-center overflow-hidden rounded-[12px]"
      style={{ '--paper': style.paper, '--ink': style.ink } as CSSProperties}
    >
      <div className={`pack-wrap relative pack-${shape}`}>
        {shape === 'tall' && (
          <div className="pack-sticks">
            <span />
            <span />
            <span />
            <span />
          </div>
        )}
        <div className="pack-face">
          <div className="pack-frame">
            <p className="pack-brand">
              Sai Tattva <span className="pack-dot" />
            </p>
            <div className="pack-title">
              <p className="pack-no">No. {packNumber(product)}</p>
              <p className="pack-name">{productName(product, lang)}</p>
              <p className="pack-kind">{resolveText({ k: TYPE_KEY[product.category] }, lang)}</p>
            </div>
            <div className="pack-foot">
              <span>Shirdi</span>
              <span>{packContents(product)}</span>
            </div>
          </div>
        </div>
        <div className="pack-shadow" />
      </div>
    </div>
  )
}

export function ProductCarousel({ items, lang }: { items: ProductItem[]; lang: Lang }) {
  const reducedMotion = useReducedMotion()
  return (
    <motion.ul
      className="edge-fade-x -mx-5 flex w-[calc(100%+2.5rem)] snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:-mx-6 sm:w-[calc(100%+3rem)] sm:px-6 [&::-webkit-scrollbar]:hidden"
      initial="hidden"
      animate="shown"
      variants={{ hidden: {}, shown: { transition: { staggerChildren: reducedMotion ? 0 : 0.09, delayChildren: 0.1 } } }}
    >
      {items.map((item) => (
        <motion.li
          key={item.id}
          className="snap-start"
          variants={{
            hidden: { opacity: 0, y: reducedMotion ? 0 : 18, filter: reducedMotion ? 'none' : 'blur(6px)' },
            shown: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 1, ease: [0.16, 1, 0.3, 1] } },
          }}
        >
          <ProductCard item={item} lang={lang} />
        </motion.li>
      ))}
    </motion.ul>
  )
}

function ProductCard({ item, lang }: { item: ProductItem; lang: Lang }) {
  const busy = useChatStore((state) => state.busy)
  const [justAdded, setJustAdded] = useState(false)
  const product = PRODUCT_BY_ID[item.id]
  if (!product) return null
  const name = productName(product, lang)
  const off = discountPercent(product.price, product.mrp)

  const add = () => {
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 1800)
    void sendInput({ kind: 'action', action: { t: 'add', id: product.id } }, resolveText({ k: 'echoAdd', v: { name } }, lang))
  }

  return (
    <article className="glass-soft group flex w-[208px] flex-col gap-3 rounded-[18px] p-2.5 sm:w-[220px]">
      <div className="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5">
        <PackVisual product={product} lang={lang} />
      </div>
      <div className="flex flex-col gap-1 px-1.5">
        <h3 className="font-display text-[1.3rem] leading-tight text-bone">{name}</h3>
        <p className="text-[0.8rem] tracking-wide text-sage">{product.notes.join(' · ')}</p>
        {item.why && <p className="mt-1 text-sm leading-snug text-bone/85">{resolveText(item.why, lang)}</p>}
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 px-1.5 pb-1">
        <p className="flex items-baseline gap-1.5 text-bone">
          <span className="tabular-nums">{formatINR(product.price)}</span>
          <s className="text-xs text-sage tabular-nums">{formatINR(product.mrp)}</s>
          <span className="sr-only">{resolveText({ k: 'off', v: { pct: off } }, lang)}</span>
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            void sendInput(
              { kind: 'action', action: { t: 'know', id: product.id } },
              resolveText({ k: 'echoKnow', v: { name } }, lang),
            )
          }
          className="min-h-11 px-1 text-[0.8rem] text-sage underline decoration-sage/40 underline-offset-4 transition-colors hover:text-bone focus-visible:outline-2 focus-visible:outline-ember disabled:opacity-50"
        >
          {resolveText({ k: 'knowMore' }, lang)}
        </button>
      </div>
      <button
        type="button"
        disabled={busy && !justAdded}
        onClick={add}
        aria-live="polite"
        className={`relative min-h-11 overflow-hidden rounded-full text-sm font-medium transition-colors duration-700 focus-visible:outline-2 focus-visible:outline-ember disabled:opacity-60 ${
          justAdded ? 'bg-ember/20 text-ember' : 'bg-bone text-ink hover:bg-ember'
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={justAdded ? 'added' : 'add'}
            className="block"
            initial={{ y: '110%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '-110%', opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            {justAdded ? `${resolveText({ k: 'addedShort' }, lang)} ✓` : resolveText({ k: 'addToCart' }, lang)}
          </motion.span>
        </AnimatePresence>
      </button>
    </article>
  )
}
