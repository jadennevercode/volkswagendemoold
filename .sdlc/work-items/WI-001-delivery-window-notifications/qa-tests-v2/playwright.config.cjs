const path = require('node:path');

const repoRoot = path.resolve(__dirname, '../../../..');
const { defineConfig, devices } = require(
  path.join(repoRoot, 'frontend/node_modules/@playwright/test'),
);

module.exports = defineConfig({
  testDir: __dirname,
  testMatch: /qa-v2\.spec\.cjs/,
  fullyParallel: false,
  retries: 0,
  reporter: [
    ['list'],
    ['junit', { outputFile: path.join(__dirname, '../qa-artifacts-v2/qa-browser.xml') }],
  ],
  outputDir: path.join(__dirname, '../qa-artifacts-v2/browser'),
  use: {
    baseURL: 'http://127.0.0.1:5173',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'desktop-1440',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: [
    {
      command: 'VOMS_NO_LATENCY=1 uv run uvicorn app.main:app --port 8000',
      cwd: path.join(repoRoot, 'backend'),
      url: 'http://127.0.0.1:8000/api/session',
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: 'npm run dev',
      cwd: path.join(repoRoot, 'frontend'),
      url: 'http://127.0.0.1:5173',
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
});
