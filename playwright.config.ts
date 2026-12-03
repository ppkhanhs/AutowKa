import { defineConfig } from '@playwright/test';

const local = 'http://127.0.0.1:4173';
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  forbidOnly: Boolean(process.env.CI),
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: process.env.BASE_URL ?? local, trace: 'retain-on-failure' },
  webServer: process.env.BASE_URL ? undefined : {
    command: 'node server.mjs',
    url: local,
    reuseExistingServer: !process.env.CI,
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
