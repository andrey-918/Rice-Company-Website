import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const publicUrl = process.env.RICE_PUBLIC_URL || env.RICE_PUBLIC_URL
  const base = publicUrl ? `${publicUrl.replace(/\/+$/, '')}/` : '/'
  const host = process.env.HOST || '0.0.0.0'
  const port = Number(process.env.PORT || 8443)

  return {
    base,
    build: {
      sourcemap: mode === 'development' ? 'inline' : false,
      minify: mode !== 'development',
    },
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      host,
      port,
      strictPort: true,
    },
    preview: {
      host,
      port,
    },
  }
})
