import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webmanifest}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // <== 365 days
              },
              cacheKeyWillBeUsed: async ({ request }) => {
                return `${request.url}`;
              }
            }
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gstatic-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // <== 365 days
              }
            }
          }
        ]
      },
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
      manifest: {
        name: 'Sailor Moon - Celestial Magic Navigation',
        short_name: 'Sailor Moon',
        description: 'Magical celestial navigation app inspired by Sailor Moon! Calculate bearings with retro digital art styling.',
        theme_color: '#e879f9',
        background_color: '#1a0d29',
        display: 'fullscreen',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 192 192\'%3E%3Crect width=\'192\' height=\'192\' fill=\'%23e879f9\'/%3E%3Ccircle cx=\'96\' cy=\'96\' r=\'60\' fill=\'%23f472b6\' stroke=\'%23fff\' stroke-width=\'4\'/%3E%3Cpath d=\'M96 56 L106 76 L128 76 L112 92 L118 114 L96 102 L74 114 L80 92 L64 76 L86 76 Z\' fill=\'%23fff\'/%3E%3Ctext x=\'96\' y=\'160\' text-anchor=\'middle\' fill=\'%23fff\' font-size=\'24\' font-weight=\'bold\'%3E🌙%3C/text%3E%3C/svg%3E',
            sizes: '192x192',
            type: 'image/svg+xml'
          },
          {
            src: 'data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 512 512\'%3E%3Crect width=\'512\' height=\'512\' fill=\'%23e879f9\'/%3E%3Ccircle cx=\'256\' cy=\'256\' r=\'160\' fill=\'%23f472b6\' stroke=\'%23fff\' stroke-width=\'8\'/%3E%3Cpath d=\'M256 136 L276 196 L336 196 L292 232 L312 292 L256 260 L200 292 L220 232 L176 196 L236 196 Z\' fill=\'%23fff\'/%3E%3Ctext x=\'256\' y=\'420\' text-anchor=\'middle\' fill=\'%23fff\' font-size=\'64\' font-weight=\'bold\'%3E🌙%3C/text%3E%3C/svg%3E',
            sizes: '512x512',
            type: 'image/svg+xml'
          }
        ]
      }
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@assets': path.resolve(__dirname, './attached_assets')
    }
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          ui: ['lucide-react']
        }
      }
    }
  },
  server: {
    host: '0.0.0.0',
    port: 5000
  },
  preview: {
    host: '0.0.0.0',
    port: 5000
  }
});