import { defineConfig, devices } from '@playwright/test';

export const baseURL = 'https://practicetestautomation.com';

export default defineConfig({
  testDir: './tests',
  timeout: 30 * 1000,
  expect: { timeout: 5000 },
  fullyParallel: true, // enables parallel test execution
  // Use globalThis to avoid TypeScript "Cannot find name 'process'" when Node types are not installed
  forbidOnly: !!((globalThis as any).process?.env?.CI),
  retries: (globalThis as any).process?.env?.CI ? 2 : 0,
  workers: (globalThis as any).process?.env?.CI ? 1 : undefined,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/playwright-report', open: 'never' }]
  ],

  // Global defaults
  use: {
    headless: false, // run headed by default
    viewport: { width: 1280, height: 720 },
    actionTimeout: 0,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on',
    baseURL
  },

  // Multi-browser projects
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        headless: false
      }
    },
    {
      name: 'firefox',
      use: {
        ...devices['Desktop Firefox'],
        headless: false
      }
    },
    {
      name: 'webkit',
      use: {
        ...devices['Desktop Safari'],
        headless: false
      }
    }
  ]
});