import { defineConfig } from 'vite'
import { resolve } from 'path'
import tailwindcss from '@tailwindcss/vite'

const aiohaRoot = resolve(__dirname, '../aioha')

export default defineConfig(({ command }) => ({
  plugins: [tailwindcss()],
  resolve:
    command === 'serve'
      ? {
          // The dev app exercises unreleased core features, so serve it from the local checkout.
          alias: [
            { find: /^@aioha\/aioha$/, replacement: resolve(aiohaRoot, 'build/index.js') },
            { find: /^@aioha\/aioha\/(.*)$/, replacement: resolve(aiohaRoot, '$1') }
          ]
        }
      : undefined,
  server: {
    fs: {
      allow: [resolve(__dirname, '..')]
    }
  }
}))
