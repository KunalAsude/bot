import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Sai Tattva',
    short_name: 'Sai Tattva',
    description: 'Agarbatti, dhoop and gift boxes hand-rolled in Shirdi, through a calm devotional chat assistant.',
    start_url: '/',
    display: 'standalone',
    background_color: '#0A0B09',
    theme_color: '#0A0B09',
    icons: [
      { src: '/pwa-icon/192', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/pwa-icon/512', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/pwa-icon/maskable', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
