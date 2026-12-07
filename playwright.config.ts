import { defineConfig } from '@playwright/test';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const local = 'http://127.0.0.1:4273';
if (!process.env.BASE_URL) {
  process.env.ACADEMY_E2E_DATA_DIR ??= mkdtempSync(join(tmpdir(), 'academy-e2e-'));
}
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
    reuseExistingServer: false,
    env: { PORT:'4273', ACADEMY_DATA_DIR:process.env.ACADEMY_E2E_DATA_DIR!, NODE_ENV:'test',
      TURSO_DATABASE_URL:'', TURSO_AUTH_TOKEN:'', VERCEL:'' },
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
