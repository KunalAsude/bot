import type { CopyKey } from '@/data/copy'

export const LANGS = ['en', 'hi', 'mr'] as const
export type Lang = (typeof LANGS)[number]
export type Localized = Record<Lang, string>

export type Category =
  | 'masala'
  | 'premium-masala'
  | 'masala-pack'
  | 'scented'
  | 'dhoop'
  | 'cup-dhoop'
  | 'kapoor-dani'
  | 'gift-box'

export type GroupId = 'masala' | 'scented' | 'dhoop' | 'cup' | 'pack' | 'kapoor' | 'gift'
export type Occasion = 'pooja' | 'meditation' | 'home' | 'gifting'
export type Mood = 'calm' | 'fresh' | 'devotional' | 'warm'
export type Strength = 'light' | 'medium' | 'strong'
export type PayMethod = 'upi' | 'cod' | 'card'
export type DealerQty = 'under50' | 'mid' | 'high'
export type FinderStep = 'occasion' | 'mood' | 'strength'
export type CheckoutStep = 'saved' | 'name' | 'mobile' | 'address' | 'pincode' | 'payment' | 'review'
export type DealerStep = 'name' | 'shop' | 'place' | 'products' | 'qty' | 'mobile' | 'review'
export type Topic =
  | 'explore'
  | 'finder'
  | 'dhoop'
  | 'gift'
  | 'dealer'
  | 'cart'
  | 'track'
  | 'whatsapp'
  | 'about'

export interface Product {
  id: string
  name: string
  nameHi: string
  nameMr: string
  aliases: string[]
  category: Category
  price: number
  mrp: number
  notes: string[]
  description: string
  occasions: Occasion[]
  moods: Mood[]
  strength: Strength
  burnTime: string
  packColor: string
}

export type Text =
  | { k: CopyKey; v?: Record<string, Text | string | number> }
  | { raw: string }
  | { prod: string; long?: boolean }
  | { faq: string }

export type Action =
  | { t: 'start'; topic: Topic }
  | { t: 'group'; id: GroupId }
  | { t: 'know'; id: string }
  | { t: 'add'; id: string; qty?: number }
  | { t: 'pick'; id: string; qty: number }
  | { t: 'finder'; step: FinderStep; value: string }
  | { t: 'checkout' }
  | { t: 'pay'; method: PayMethod }
  | { t: 'edit'; step: CheckoutStep }
  | { t: 'saved'; use: boolean }
  | { t: 'confirm' }
  | { t: 'back' }
  | { t: 'dealer-group'; id: GroupId }
  | { t: 'dealer-done' }
  | { t: 'dealer-qty'; value: DealerQty }

export interface Chip {
  label: Text
  action: Action
  selected?: boolean
}

export interface CartLine {
  id: string
  qty: number
}

export interface PricedLine {
  id: string
  qty: number
  unit: number
}

/** Delivery details remembered on this device after a confirmed order. */
export interface Customer {
  name: string
  mobile: string
  address: string
  pincode: string
  city?: string
}

export interface Draft {
  /** Set only while asking "same address as last time?". */
  saved?: Customer
  lines: PricedLine[]
  total: number
  name?: string
  mobile?: string
  address?: string
  pincode?: string
  city?: string
  payment?: PayMethod
}

export interface Order {
  id: string
  createdAt: number
  lines: PricedLine[]
  total: number
  name: string
  mobile: string
  address: string
  pincode: string
  city?: string
  payment: PayMethod
}

export interface Lead {
  createdAt: number
  name: string
  shop: string
  place: string
  groups: GroupId[]
  qty: DealerQty
  mobile: string
}

export interface ProductItem {
  id: string
  why?: Text
}

export type Body =
  | { kind: 'text'; text: Text }
  | { kind: 'list'; items: Text[] }
  | { kind: 'groups' }
  | { kind: 'products'; items: ProductItem[] }
  | { kind: 'detail'; id: string }
  | { kind: 'receipt'; lines: { id: string; qty: number }[] }
  | { kind: 'cart' }
  | { kind: 'review'; draft: Draft }
  | { kind: 'done'; order: Order }
  | { kind: 'timeline'; order: Order }
  | { kind: 'lead'; lead: Lead }
  | { kind: 'link'; label: Text; url: string }

export interface ChatMessage {
  id: string
  role: 'bot' | 'user'
  body: Body
  chips?: Chip[]
  lang: Lang
}

export interface DealerDraft {
  name?: string
  shop?: string
  place?: string
  groups: GroupId[]
  qty?: DealerQty
  mobile?: string
}

export type Flow =
  | { name: 'idle' }
  | { name: 'finder'; step: FinderStep; occasion?: Occasion; mood?: Mood }
  | { name: 'checkout'; step: CheckoutStep; draft: Draft }
  | { name: 'dealer'; step: DealerStep; draft: DealerDraft }
  | { name: 'track' }

export type Effect =
  | { t: 'add'; id: string; qty: number }
  | { t: 'clear' }
  | { t: 'order'; order: Order }
  | { t: 'lead'; lead: Lead }

export interface Reply {
  body: Body
  chips?: Chip[]
}

export type EngineInput = { kind: 'text'; text: string } | { kind: 'action'; action: Action }

export interface EngineContext {
  cart: CartLine[]
  orders: Order[]
  flow: Flow
  transcript: string[]
  now: number
  customer?: Customer | null
}

export interface EngineResult {
  replies: Reply[]
  flow: Flow
  effects: Effect[]
  chipsUpdate?: Chip[]
  restart?: boolean
}
