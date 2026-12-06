import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Instrument_Serif, Tiro_Devanagari_Hindi } from 'next/font/google'
import './globals.css'

const geist = Geist({ subsets: ['latin'], variable: '--font-geist' })
const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument',
  display: 'swap',
})
const tiroDevanagari = Tiro_Devanagari_Hindi({
  subsets: ['devanagari'],
  weight: '400',
  variable: '--font-tiro',
  display: 'swap',
  // Only Hindi and Marathi need it; English visitors shouldn't wait on it.
  preload: false,
})

export const metadata: Metadata = {
  title: 'Sai Tattva Sahayak | Agarbatti, Dhoop and Gift Boxes from Shirdi',
  description:
    'Shop Sai Tattva agarbatti, dhoop and prasad boxes hand-rolled in Shirdi, through a calm devotional chat assistant. Order, check out and send dealer enquiries in English, हिंदी or मराठी.',
  generator: 'v0.app',
  openGraph: {
    type: 'website',
    siteName: 'Sai Tattva',
    title: 'Sai Tattva · Shirdi | चलो साई की ओर',
    description: 'Agarbatti, dhoop and prasad boxes hand-rolled in Shirdi. Chat with Sahayak in English, हिंदी or मराठी.',
    locale: 'en_IN',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sai Tattva · Shirdi | चलो साई की ओर',
    description: 'Agarbatti, dhoop and prasad boxes hand-rolled in Shirdi. Chat with Sahayak in English, हिंदी or मराठी.',
  },
  appleWebApp: { capable: true, title: 'Sai Tattva', statusBarStyle: 'black-translucent' },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0a0b09',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${instrumentSerif.variable} ${tiroDevanagari.variable} bg-ink text-bone`}
    >
      <body className="antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
