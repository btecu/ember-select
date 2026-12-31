import { createArgosReporterOptions } from '@argos-ci/playwright/reporter';
import { defineConfig, devices } from '@playwright/test';

const port = 4321;
const viewport = { width: 500, height: 1300 };

export default defineConfig({
  testDir: 'tests/visual',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: [
    [process.env.CI ? 'dot' : 'list'],
    // The screenshots are compared by Argos, once the repository has an `ARGOS_TOKEN` secret
    ['@argos-ci/playwright/reporter', createArgosReporterOptions({ uploadToArgos: Boolean(process.env.ARGOS_TOKEN) })],
  ],
  use: {
    baseURL: `http://localhost:${port}`,
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: { args: ['--disable-lcd-text', '--font-render-hinting=none'] },
        viewport,
      },
    },
    { name: 'firefox', use: { ...devices['Desktop Firefox'], viewport } },
    { name: 'webkit', use: { ...devices['Desktop Safari'], viewport } },
  ],
  webServer: {
    command: `pnpm start --port ${port} --strictPort`,
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
  },
});
