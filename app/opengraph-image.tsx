import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const alt = 'Sai Tattva · Shirdi. चलो साई की ओर'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const read = (...parts: string[]) => readFile(join(process.cwd(), ...parts))

export default async function Image() {
  const [photo, serif, devanagari] = await Promise.all([
    read('public', 'images', 'incense-stick.jpg'),
    read('app', '_og', 'InstrumentSerif.ttf'),
    read('app', '_og', 'TiroDevanagariHindi.ttf'),
  ])
  const photoSrc = `data:image/jpeg;base64,${photo.toString('base64')}`

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: '#0A0B09' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photoSrc} alt="" width={1200} height={655} style={{ position: 'absolute', left: 0, top: -12, objectFit: 'cover' }} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            background: 'linear-gradient(90deg, rgba(10,11,9,0.92) 0%, rgba(10,11,9,0.55) 38%, rgba(10,11,9,0) 62%)',
          }}
        />
        <div style={{ position: 'absolute', left: 72, top: 64, display: 'flex', alignItems: 'center' }}>
          <div style={{ width: 14, height: 14, borderRadius: 14, background: '#C8692A', boxShadow: '0 0 22px 6px rgba(200,105,42,0.55)', display: 'flex' }} />
          <div style={{ marginLeft: 22, fontFamily: 'Instrument Serif', fontSize: 34, letterSpacing: 9, color: '#ECE8DF', display: 'flex' }}>
            SAI TATTVA · Shirdi
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 72,
            bottom: 72,
            display: 'flex',
            fontFamily: 'Tiro Devanagari Hindi',
            fontSize: 64,
            color: '#ECE8DF',
          }}
        >
          चलो साई की ओर
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Instrument Serif', data: serif, style: 'normal', weight: 400 },
        { name: 'Tiro Devanagari Hindi', data: devanagari, style: 'normal', weight: 400 },
      ],
    },
  )
}
