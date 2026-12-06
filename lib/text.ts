import { copy } from '@/data/copy'
import { FAQ_BY_ID } from '@/data/faq'
import { PRODUCT_BY_ID, TYPE_KEY } from '@/data/products'
import type { Lang, Product, Text } from '@/lib/types'

const priceFormatter = new Intl.NumberFormat('en-IN')

export const formatINR = (amount: number) => `₹${priceFormatter.format(amount)}`

export function productName(product: Product, lang: Lang): string {
  if (lang === 'hi') return product.nameHi
  if (lang === 'mr') return product.nameMr
  return product.name
}

export function productLabel(id: string, lang: Lang, long = false): string {
  const product = PRODUCT_BY_ID[id]
  if (!product) return id
  const name = productName(product, lang)
  if (!long) return name
  const type = resolveText({ k: TYPE_KEY[product.category] }, lang)
  return `${name} ${lang === 'en' ? type.toLowerCase() : type}`
}

export function resolveText(text: Text, lang: Lang): string {
  if ('raw' in text) return text.raw
  if ('prod' in text) return productLabel(text.prod, lang, text.long)
  if ('faq' in text) return FAQ_BY_ID[text.faq]?.answer[lang] ?? ''
  const template = copy[text.k][lang]
  return template.replace(/\{(\w+)\}/g, (_match, key: string) => {
    const value = text.v?.[key]
    if (value === undefined) return ''
    return typeof value === 'string' || typeof value === 'number'
      ? String(value)
      : resolveText(value, lang)
  })
}

export function textLength(text: Text): number {
  return resolveText(text, 'en').length
}
