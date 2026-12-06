'use client'

import { ArrowUp, Mic } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { sendInput } from '@/lib/chat-actions'
import { useChatStore } from '@/lib/store'
import { resolveText } from '@/lib/text'
import type { Lang } from '@/lib/types'

interface SpeechResultEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>
}

interface SpeechRecognitionLike {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onresult: ((event: SpeechResultEvent) => void) | null
  onend: (() => void) | null
  start: () => void
  abort: () => void
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike

const SPEECH_LOCALE: Record<Lang, string> = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN' }

function speechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  const speechWindow = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor
    webkitSpeechRecognition?: SpeechRecognitionConstructor
  }
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition ?? null
}

export function Composer() {
  const lang = useChatStore((state) => state.lang)
  const busy = useChatStore((state) => state.busy)
  const [value, setValue] = useState('')
  const [listening, setListening] = useState(false)
  const [voiceSupported, setVoiceSupported] = useState(false)
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null)

  useEffect(() => {
    setVoiceSupported(speechRecognitionConstructor() !== null)
    return () => recognitionRef.current?.abort()
  }, [])

  const submit = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed) return
    setValue('')
    void sendInput({ kind: 'text', text: trimmed })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submit(value)
  }

  const toggleListening = () => {
    if (listening) {
      recognitionRef.current?.abort()
      setListening(false)
      return
    }
    const Recognition = speechRecognitionConstructor()
    if (!Recognition) return
    const recognition = new Recognition()
    recognition.lang = SPEECH_LOCALE[lang]
    recognition.interimResults = false
    recognition.maxAlternatives = 1
    recognition.onresult = (event) => submit(event.results[0]?.[0]?.transcript ?? '')
    recognition.onend = () => {
      recognitionRef.current = null
      setListening(false)
    }
    recognitionRef.current = recognition
    recognition.start()
    setListening(true)
  }

  return (
    <div className="px-4 sm:px-6">
      <form onSubmit={handleSubmit} className="composer mx-auto flex max-w-[640px] items-center gap-1.5 rounded-full p-1.5">
        {voiceSupported && (
          <button
            type="button"
            onClick={toggleListening}
            aria-pressed={listening}
            aria-label={resolveText({ k: 'speak' }, lang)}
            className={`grid size-11 shrink-0 place-items-center rounded-full transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-ember ${
              listening ? 'bg-ember/20 text-ember' : 'text-sage hover:text-bone'
            }`}
          >
            <Mic aria-hidden="true" className={`size-[18px] ${listening ? 'animate-pulse' : ''}`} />
          </button>
        )}

        <label htmlFor="chat-input" className="sr-only">
          {resolveText({ k: 'inputPlaceholder' }, lang)}
        </label>
        <input
          id="chat-input"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={resolveText({ k: 'inputPlaceholder' }, lang)}
          autoComplete="off"
          enterKeyHint="send"
          className={`min-h-11 min-w-0 flex-1 bg-transparent text-base text-bone placeholder:text-sage/80 focus:outline-none ${voiceSupported ? 'px-1' : 'px-4'}`}
        />

        <button
          type="submit"
          data-composer-send=""
          disabled={busy || !value.trim()}
          aria-label={resolveText({ k: 'send' }, lang)}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-ember text-ink transition-[opacity,transform] duration-500 focus-visible:outline-2 focus-visible:outline-bone enabled:hover:scale-105 disabled:opacity-30"
        >
          <ArrowUp aria-hidden="true" className="size-5" />
        </button>
      </form>
    </div>
  )
}
