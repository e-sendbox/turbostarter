import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: {
    baseURL: 'http://127.0.0.1:6007',
  },
  webServer: {
    command: 'pnpm exec http-server storybook-static -p 6007 -s',
    url: 'http://127.0.0.1:6007',
    reuseExistingServer: true,
    timeout: 30_000,
  },
});
