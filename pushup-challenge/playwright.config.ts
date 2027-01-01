import { defineConfig, devices } from '@playwright/test'

// Runs the production build against a local Supabase (`npm run db:start`). See README → Tests.
// Full Chromium instead of the headless shell, which has no notifications.
// The iPhone projects use WebKit, the engine behind Safari on iOS.
const only = process.env.E2E_BROWSER // 'chromium' or 'webkit'; both by default
const projects = [
  { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'], channel: 'chromium', viewport: { width: 1280, height: 860 } } },
  { name: 'android-chromium', use: { ...devices['Pixel 7'], channel: 'chromium' } },
  { name: 'iphone-webkit', use: devices['iPhone 15 Pro'] },
  { name: 'iphone-landscape-webkit', use: devices['iPhone 15 Pro landscape'] },
]

export default defineConfig({
  testDir: 'tests/e2e',
  workers: 3,
  timeout: 45_000,
  expect: { timeout: 8_000 },
  reporter: [['list']],
  use: { baseURL: 'http://127.0.0.1:4173', screenshot: 'only-on-failure', timezoneId: 'Asia/Jerusalem' },
  projects: projects.filter((p) => !only || p.name.endsWith(only)),
  webServer: { command: 'npm run preview -- --host 127.0.0.1', url: 'http://127.0.0.1:4173', reuseExistingServer: true },
})
