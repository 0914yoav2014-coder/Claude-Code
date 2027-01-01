import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import splash from './public/splash/splash.json' with { type: 'json' }

/** iOS shows a launch image only when one matches the device exactly, so there is a <link> per screen size. */
const appleSplash = (): Plugin => ({
  name: 'apple-splash',
  transformIndexHtml: () =>
    splash.map(({ file, width, height, ratio, orientation }) => ({
      tag: 'link',
      injectTo: 'head' as const,
      attrs: {
        rel: 'apple-touch-startup-image',
        href: `/splash/${file}`,
        media: `(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: ${orientation})`,
      },
    })),
})

export default defineConfig({
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  build: { target: ['es2022', 'safari16.4'] },
  plugins: [
    react(),
    tailwindcss(),
    appleSplash(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'prompt',
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,woff2,svg}', 'icons/icon-192.png'],
        // The interface is English; other alphabets load on demand if a name ever needs them.
        globIgnores: ['**/*-{cyrillic,cyrillic-ext,greek,greek-ext,vietnamese}-*.woff2'],
      },
      manifest: {
        id: '/',
        name: 'PushUp Challenge',
        short_name: 'PushUp',
        description: 'One push-up on day one. 365 on day 365. Track every day of 2027.',
        lang: 'en',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'any',
        background_color: '#000000',
        theme_color: '#000000',
        categories: ['fitness', 'health', 'sports'],
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [{ name: 'Progress', url: '/progress' }, { name: 'Friends', url: '/friends' }],
      },
    }),
  ],
})
