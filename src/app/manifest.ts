import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Rider Connect',
    short_name: 'RiConnect',
    description: 'Rider Connect to view my performance and earnings',
    start_url: '/login',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#614C88',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}