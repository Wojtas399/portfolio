import { defineConfig, devices } from '@playwright/test';
import { basePath } from './site.config';

const port = 4322;
const baseURL = `http://localhost:${port}${basePath}/`;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    // Keep test runs out of the author's Cloudflare Web Analytics.
    launchOptions: { args: ['--host-resolver-rules=MAP static.cloudflareinsights.com ~NOTFOUND'] },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // --ignore-lock keeps preview in the foreground (Astro backgrounds it when run by an agent)
    command: `npm run build && npm run preview -- --port ${port} --ignore-lock`,
    port,
    reuseExistingServer: false,
    timeout: 180_000,
  },
});
