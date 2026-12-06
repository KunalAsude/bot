import { respond, startChips } from '@/lib/chat-engine'
import { clampQty } from '@/lib/commerce'
import { greetingKey, nearAartiTime } from '@/lib/greeting'
import { launchFlight, takeClaim } from '@/lib/fly-to-cart'
import { chime } from '@/lib/sound'
import { cancelSpeech, speak } from '@/lib/speech'
import { useCartStore, useChatStore, useFxStore, usePrefsStore } from '@/lib/store'
import { resolveText, textLength } from '@/lib/text'
import type { Body, ChatMessage, Effect, EngineInput, Lang, Reply } from '@/lib/types'

const MIN_REPLY_MS = 450
const MAX_REPLY_MS = 900
const BURST_MS = 1200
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

/** Quick taps on the same product within BURST_MS share one echo message and one receipt. */
interface Burst {
  id: string
  qty: number
  until: number
  echoId: string
  echoText: string
  receiptId?: string
}
let burst: Burst | null = null

/** Adds to the cart; if no button launched its own flight, an ember drifts up from the composer. */
function addToCart(id: string, qty: number): void {
  if (!takeClaim()) launchFlight({ qty })
  useCartStore.getState().addLine(id, qty)
  useFxStore.setState({ lastAddAt: Date.now() })
}

function refreshBurst(current: Burst): void {
  const chat = useChatStore.getState()
  const qty = clampQty(current.qty)
  chat.updateMessage(current.echoId, (message) => ({
    ...message,
    body: { kind: 'text', text: { raw: qty > 1 ? `${current.echoText} × ${qty}` : current.echoText } },
  }))
  const receiptId = current.receiptId
  if (receiptId) {
    chat.updateMessage(receiptId, (message) => ({ ...message, body: { kind: 'receipt', lines: [{ id: current.id, qty }] } }))
  }
}

function mergeIntoBurst(id: string, qty: number): boolean {
  const now = Date.now()
  if (!burst || burst.id !== id || now > burst.until) return false
  burst.qty += qty
  burst.until = now + BURST_MS
  addToCart(id, qty)
  refreshBurst(burst)
  return true
}

function whenIdle(): Promise<void> {
  return new Promise((resolve) => {
    if (!useChatStore.getState().busy) return resolve()
    const unsubscribe = useChatStore.subscribe((state) => {
      if (state.busy) return
      unsubscribe()
      resolve()
    })
  })
}

function applyEffects(effects: Effect[]): void {
  const cart = useCartStore.getState()
  for (const effect of effects) {
    if (effect.t === 'add') addToCart(effect.id, effect.qty)
    else if (effect.t === 'clear') cart.clearCart()
    else if (effect.t === 'order') {
      cart.addOrder(effect.order)
      // Remembered on this device only, so the next checkout can offer the same address.
      const { name, mobile, address, pincode, city } = effect.order
      usePrefsStore.getState().rememberCustomer({ name, mobile, address, pincode, city })
      chime()
    }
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
  const addAction = input.kind === 'action' && input.action.t === 'add' ? input.action : null
  if (addAction) {
    // Adds never get dropped: same-product taps merge, anything else waits for the reply in progress.
    const qty = clampQty(addAction.qty ?? 1)
    if (mergeIntoBurst(addAction.id, qty)) return
    while (useChatStore.getState().busy) await whenIdle()
    if (mergeIntoBurst(addAction.id, qty)) return
  }

  const chat = useChatStore.getState()
  if (chat.busy) return

  if (input.kind === 'text') {
    const detected = detectLang(input.text)
    if (detected) chat.setLang(detected)
  }

  const shownText = echo ?? (input.kind === 'text' ? input.text : '')
  cancelSpeech()
  const echoId = newId()
  chat.append({
    id: echoId,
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
      customer: usePrefsStore.getState().customer,
    })

    applyEffects(result.effects)
    const added = addAction ? result.effects.find((effect) => effect.t === 'add') : undefined
    const current: Burst | null =
      added?.t === 'add' ? { id: added.id, qty: added.qty, until: Date.now() + BURST_MS, echoId, echoText: shownText } : null
    burst = current

    for (const reply of result.replies) {
      await pause(typingDelay(reply.body))
      const message = botMessage(reply)
      useChatStore.getState().append(message)
      if (message.body.kind === 'detail') useFxStore.setState({ tintId: message.body.id, tintAt: Date.now() })
      if (message.body.kind === 'text' && usePrefsStore.getState().listen) speak(resolveText(message.body.text, message.lang), message.lang)
      if (current && message.body.kind === 'receipt') {
        current.receiptId = message.id
        // Taps that landed while the reply was typing are already in the burst total.
        refreshBurst(current)
      }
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
  const now = new Date()
  const chips = nearAartiTime(now) ? [{ label: { k: 'showKapoor' as const }, action: { t: 'group' as const, id: 'kapoor' as const } }, ...startChips()] : startChips()
  const greeting: ChatMessage = {
    id: newId(),
    role: 'bot',
    body: { kind: 'text', text: { k: greetingKey(now) } },
    lang: chat.lang,
  }
  if (!nearAartiTime(now)) {
    chat.append({ ...greeting, chips })
  } else {
    // One soft hint, as its own line, with the Kapoor Dani chip first.
    chat.append(greeting)
    chat.append({ id: newId(), role: 'bot', body: { kind: 'text', text: { k: 'aartiHint' } }, chips, lang: chat.lang })
  }
  chat.setChips(chips)
}
