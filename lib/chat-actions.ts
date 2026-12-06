import { respond, startChips } from '@/lib/chat-engine'
import { useCartStore, useChatStore } from '@/lib/store'
import { textLength } from '@/lib/text'
import type { Body, ChatMessage, Effect, EngineInput, Lang, Reply } from '@/lib/types'

const MIN_REPLY_MS = 450
const MAX_REPLY_MS = 900
const LANGUAGE_SCRIPT = /[\u0900-\u097F]/
const MARATHI_MARKERS = /आहे|मला|तुम्ही|पाहिजे|नाही|सांगा|करा/

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
const pause = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export function detectLang(text: string): Lang | null {
  if (!LANGUAGE_SCRIPT.test(text)) return null
  return MARATHI_MARKERS.test(text) ? 'mr' : 'hi'
}

function typingDelay(body: Body): number {
  if (body.kind !== 'text') return MIN_REPLY_MS + 150
  return Math.min(MAX_REPLY_MS, MIN_REPLY_MS + textLength(body.text) * 3)
}

function applyEffects(effects: Effect[]): void {
  const cart = useCartStore.getState()
  for (const effect of effects) {
    if (effect.t === 'add') cart.addLine(effect.id, effect.qty)
    else if (effect.t === 'clear') cart.clearCart()
    else if (effect.t === 'order') cart.addOrder(effect.order)
    else {
      cart.addLead(effect.lead)
      // TODO: forward dealer enquiries to a Google Sheet or CRM endpoint; localStorage and the console are the only sinks for now.
      console.log('Dealer enquiry saved', effect.lead)
    }
  }
}

function botMessage(reply: Reply): ChatMessage {
  return {
    id: newId(),
    role: 'bot',
    body: reply.body,
    chips: reply.chips,
    lang: useChatStore.getState().lang,
  }
}

export async function sendInput(input: EngineInput, echo?: string): Promise<void> {
  const chat = useChatStore.getState()
  if (chat.busy) return

  if (input.kind === 'text') {
    const detected = detectLang(input.text)
    if (detected) chat.setLang(detected)
  }

  const shownText = echo ?? (input.kind === 'text' ? input.text : '')
  chat.append({
    id: newId(),
    role: 'user',
    body: { kind: 'text', text: { raw: shownText } },
    lang: useChatStore.getState().lang,
  })
  chat.pushTranscript(shownText)
  chat.setChips([])
  chat.setBusy(true)

  try {
    const cart = useCartStore.getState()
    const latest = useChatStore.getState()
    const result = respond(input, {
      cart: cart.cart,
      orders: cart.orders,
      flow: latest.flow,
      transcript: latest.transcript,
      now: Date.now(),
    })

    applyEffects(result.effects)

    for (const reply of result.replies) {
      await pause(typingDelay(reply.body))
      useChatStore.getState().append(botMessage(reply))
    }

    const lastReply = result.replies.at(-1)
    const after = useChatStore.getState()
    after.setFlow(result.flow)
    after.setChips(result.chipsUpdate ?? lastReply?.chips ?? [])
  } finally {
    useChatStore.getState().setBusy(false)
  }
}

export function startChat(): void {
  const chat = useChatStore.getState()
  if (chat.messages.length > 0) return
  chat.append({
    id: newId(),
    role: 'bot',
    body: { kind: 'text', text: { k: 'greeting' } },
    chips: startChips(),
    lang: chat.lang,
  })
  chat.setChips(startChips())
}
