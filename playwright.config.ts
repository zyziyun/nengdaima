import { defineConfig, devices } from '@playwright/test';

const PORT = 4411;
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 30_000,
  use: { baseURL: process.env.E2E_BASE_URL ?? `http://127.0.0.1:${PORT}` },
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : { command: `python3 -m http.server ${PORT} --bind 127.0.0.1 -d dist`, port: PORT, reuseExistingServer: true, stdout: 'ignore', stderr: 'ignore' },
  projects: [
    { name: 'mobile', use: { ...devices['iPhone 13'], browserName: 'webkit' } },
    { name: 'mobile-chrome', use: { ...devices['Pixel 7'] } },
  ],
});
