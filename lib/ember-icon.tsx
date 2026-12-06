import { ImageResponse } from 'next/og'

/** An ember dot with a soft glow on ink. `dot` is the dot's share of the icon; maskable icons keep it inside the safe zone. */
export function emberIcon(side: number, dot = 0.2): ImageResponse {
  const radius = Math.round(side * dot)
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0A0B09' }}>
        <div
          style={{
            width: radius,
            height: radius,
            borderRadius: radius,
            display: 'flex',
            background: '#C8692A',
            boxShadow: `0 0 ${Math.round(radius * 1.4)}px ${Math.round(radius * 0.45)}px rgba(200,105,42,0.5)`,
          }}
        />
      </div>
    ),
    { width: side, height: side },
  )
}
