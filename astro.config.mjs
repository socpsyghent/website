// @ts-check
import { defineConfig } from 'astro/config';

// GitHub Pages: set SITE and BASE in the deploy workflow.
// - Project page (github.com/<org>/<repo>): SITE=https://<org>.github.io  BASE=/<repo>
// - Custom domain later: SITE=https://www.example.org  BASE=/
export default defineConfig({
  site: process.env.SITE || 'http://localhost:4321',
  base: process.env.BASE || '/',
  trailingSlash: 'ignore',
});
