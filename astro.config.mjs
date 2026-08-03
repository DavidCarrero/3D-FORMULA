// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

// Catálogo prerenderizado, checkout y API en SSR (ver docs/ARQUITECTURA.md)
export default defineConfig({
  output: 'server',
  adapter: vercel(),
  site: process.env.PUBLIC_SITE_URL || 'http://localhost:4321',
});
