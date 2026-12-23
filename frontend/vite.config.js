import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // strictPort: port harus 5173 agar cocok dengan CORS_ORIGIN backend
  server: { port: 5173, strictPort: true },
});
