import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://127.0.0.1:4175', reducedMotion: 'reduce', trace: 'on-first-retry' },
  webServer: {
    // Astro moves its preview to the background when an AI agent starts it, and Playwright takes
    // that for a crash. --ignore-lock keeps it here.
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4175 --ignore-lock',
    url: 'http://127.0.0.1:4175/',
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    { name: 'phone', use: { ...devices['Pixel 5'], viewport: { width: 390, height: 844 } } },
  ],
});
