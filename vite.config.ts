import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './', // works on any host (Netlify, Vercel, GH Pages, S3)
});
