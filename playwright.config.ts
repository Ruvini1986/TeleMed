import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/ui',
  use: { baseURL: 'http://127.0.0.1:3100', channel: process.env.BROWSER_CHANNEL ?? 'msedge' },
  webServer: {
    command: 'node src/main.ts',
    url: 'http://127.0.0.1:3100/health',
    env: { PORT: '3100', DATABASE_PATH: ':memory:', ADMIN_EMAIL: 'admin@example.test', ADMIN_PASSWORD: 'synthetic-password' },
  },
});
