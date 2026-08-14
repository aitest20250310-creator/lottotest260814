import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true, // 로컬 IP 및 네트워크 외부 접속 활성화 (0.0.0.0)
    port: 5173
  }
})
