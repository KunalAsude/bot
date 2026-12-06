/** Sahayak is composing: a small ember breathing beside three slow dots, no bubble. */
export function TypingIndicator() {
  return (
    <div aria-hidden="true" className="flex items-center gap-3 py-2 text-sage">
      <span className="typing-ember size-1.5 rounded-full bg-ember" />
      <span className="flex gap-1.5">
        {[0, 1, 2].map((dot) => (
          <span key={dot} className="typing-dot size-1 rounded-full bg-bone/60" style={{ animationDelay: `${dot * 0.28}s` }} />
        ))}
      </span>
    </div>
  )
}
