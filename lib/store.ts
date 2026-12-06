import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { clampQty } from '@/lib/commerce'
import type { CartLine, ChatMessage, Chip, Flow, Lang, Lead, Order } from '@/lib/types'

const MAX_TRANSCRIPT_LINES = 40

function guardedStorage(getStorage: () => Storage) {
  return {
    getItem: (name: string) => {
      try {
        return getStorage().getItem(name)
      } catch {
        return null
      }
    },
    setItem: (name: string, value: string) => {
      try {
        getStorage().setItem(name, value)
      } catch {
        // Storage is blocked or full; the state stays in memory for this visit.
      }
    },
    removeItem: (name: string) => {
      try {
        getStorage().removeItem(name)
      } catch {
        // Storage is blocked; nothing to clean up.
      }
    },
  }
}

interface CartState {
  cart: CartLine[]
  orders: Order[]
  leads: Lead[]
  addLine: (id: string, qty: number) => void
  setQty: (id: string, qty: number) => void
  removeLine: (id: string) => void
  clearCart: () => void
  addOrder: (order: Order) => void
  addLead: (lead: Lead) => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      cart: [],
      orders: [],
      leads: [],
      addLine: (id, qty) =>
        set((state) => {
          const existing = state.cart.find((line) => line.id === id)
          const nextQty = clampQty((existing?.qty ?? 0) + qty)
          return {
            cart: existing
              ? state.cart.map((line) => (line.id === id ? { ...line, qty: nextQty } : line))
              : [...state.cart, { id, qty: nextQty }],
          }
        }),
      setQty: (id, qty) =>
        set((state) => ({
          cart:
            qty < 1
              ? state.cart.filter((line) => line.id !== id)
              : state.cart.map((line) => (line.id === id ? { ...line, qty: clampQty(qty) } : line)),
        })),
      removeLine: (id) => set((state) => ({ cart: state.cart.filter((line) => line.id !== id) })),
      clearCart: () => set({ cart: [] }),
      addOrder: (order) => set((state) => ({ orders: [order, ...state.orders].slice(0, 20) })),
      addLead: (lead) => set((state) => ({ leads: [lead, ...state.leads].slice(0, 50) })),
    }),
    {
      name: 'sai-tattva-cart',
      storage: createJSONStorage(() => guardedStorage(() => localStorage)),
    },
  ),
)

interface ChatState {
  lang: Lang
  messages: ChatMessage[]
  flow: Flow
  chips: Chip[]
  transcript: string[]
  busy: boolean
  setLang: (lang: Lang) => void
  append: (message: ChatMessage) => void
  setChips: (chips: Chip[]) => void
  setFlow: (flow: Flow) => void
  pushTranscript: (line: string) => void
  setBusy: (busy: boolean) => void
}

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      lang: 'en',
      messages: [],
      flow: { name: 'idle' },
      chips: [],
      transcript: [],
      busy: false,
      setLang: (lang) => set({ lang }),
      append: (message) => set((state) => ({ messages: [...state.messages, message] })),
      setChips: (chips) => set({ chips }),
      setFlow: (flow) => set({ flow }),
      pushTranscript: (line) =>
        set((state) => ({ transcript: [...state.transcript, line].slice(-MAX_TRANSCRIPT_LINES) })),
      setBusy: (busy) => set({ busy }),
    }),
    {
      name: 'sai-tattva-chat',
      storage: createJSONStorage(() => guardedStorage(() => sessionStorage)),
      partialize: (state) => ({
        lang: state.lang,
        messages: state.messages,
        flow: state.flow,
        chips: state.chips,
        transcript: state.transcript,
      }),
    },
  ),
)
