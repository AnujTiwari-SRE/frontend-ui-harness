import { defineConfig } from '@playwright/test'
// Aligned with verify.mjs: same viewports, themes, and pass/fail criteria (console errors,
// HTTP >= 400, horizontal overflow, single h1, img alt, named buttons).
export default defineConfig({
  use: { baseURL: process.env.BASE_URL || 'http://localhost:5173' },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 } } },
  ],
})
