import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react()],
  // The build-time render (scripts/prerender.mjs) only needs the JavaScript, not the photos and PDFs.
  publicDir: isSsrBuild ? false : 'public',
}))
