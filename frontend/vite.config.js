import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const rawBase = process.env.VITE_BASE_PATH || '/';
const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

export default defineConfig({
  base: normalizedBase,
  // En desarrollo, /api se reenvía al backend local (en servidor lo hace el Nginx del host)
  server: {
    proxy: {
      '/api': { target: process.env.VITE_DEV_API_TARGET || 'http://localhost:8080', changeOrigin: true },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['pwa-192x192.png', 'pwa-512x512.png'],
      manifest: {
        name: 'Barberia Pro - Gestion de Citas',
        short_name: 'Barberia Pro',
        description: 'Sistema de gestion de citas sin empalmes y servicios para barberia',
        theme_color: '#181c24',
        background_color: '#f4f6f9',
        display: 'standalone',
        start_url: normalizedBase,
        scope: normalizedBase,
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'pwa-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
        navigateFallback: `${normalizedBase}index.html`,
      },
    }),
  ],
});
