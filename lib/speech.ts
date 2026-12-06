import type { Lang } from '@/lib/types'

const LOCALE: Record<Lang, string> = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' }
// Marathi falls back to a Hindi voice, which reads Devanagari well enough; nothing else falls back.
const FALLBACKS: Record<Lang, string[]> = { en: ['en-IN', 'en-GB', 'en'], hi: ['hi-IN', 'hi'], mr: ['mr-IN', 'mr', 'hi-IN', 'hi'] }
const RATE = 0.92
const PITCH = 0.95

export const speechSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window

/** "₹1,280" becomes "1,280 rupees"; emoji and decorative marks are dropped so they aren't read aloud. */
export function speakable(text: string): string {
  return text
    .replace(/₹\s?([\d,]+(?:\.\d+)?)/g, '$1 rupees')
    .replace(/[\p{Extended_Pictographic}️]/gu, '')
    .replace(/[×·—–]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function pickVoice(lang: Lang): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices()
  for (const code of FALLBACKS[lang]) {
    const exact = voices.find((voice) => voice.lang.replace('_', '-').toLowerCase() === code.toLowerCase())
    if (exact) return exact
    const prefix = voices.find((voice) => voice.lang.toLowerCase().startsWith(code.toLowerCase()))
    if (prefix) return prefix
  }
  return null
}

/** Reads one reply aloud. Skips quietly when the device has no suitable voice. */
export function speak(text: string, lang: Lang): void {
  if (!speechSupported()) return
  const voice = pickVoice(lang)
  const clean = speakable(text)
  if (!voice || !clean) return
  const utterance = new SpeechSynthesisUtterance(clean)
  utterance.voice = voice
  utterance.lang = voice.lang || LOCALE[lang]
  utterance.rate = RATE
  utterance.pitch = PITCH
  window.speechSynthesis.speak(utterance)
}

export function cancelSpeech(): void {
  if (speechSupported()) window.speechSynthesis.cancel()
}
