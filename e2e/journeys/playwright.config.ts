import path from 'node:path';
import {fileURLToPath} from 'node:url';

import {defineConfig, devices} from '@playwright/test';

/**
 * Whole visitor journeys on desktop, tablet and phone (UNI-4268, full-journey-audit skill).
 *
 *   npx playwright install chromium
 *   npm run test:journeys
 *
 * serve.mjs serves this checkout through the hall's own access check, with a key made up at each start. The browser may
 * reach this machine only: the shop is a stand-in and the 3D library comes from node_modules (see helpers.ts).
 * AUDIT_EVIDENCE_DIR=<folder> saves one picture per matrix cell.
 * JOURNEYS_TEST_DIR=<folder> runs a second auditor's own tests on the same pages.
 */
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const PORT = Number(process.env.JOURNEYS_PORT || 8931);
const chrome = {...devices['Desktop Chrome'], channel: 'chromium'};

export default defineConfig({
  testDir: process.env.JOURNEYS_TEST_DIR ?? HERE,
  testMatch: '*.spec.ts',
  outputDir: path.join(ROOT, 'work/journeys-results'),
  fullyParallel: true,
  forbidOnly: true,
  workers: 3,
  retries: 0,
  reporter: [['list']],
  timeout: 90_000,
  expect: {timeout: 15_000},
  use: {baseURL: `http://127.0.0.1:${PORT}`, locale: 'en-AU', timezoneId: 'Australia/Brisbane'},
  projects: [
    {name: 'desktop', use: {...chrome, viewport: {width: 1440, height: 900}}},
    {name: 'tablet', use: {...chrome, viewport: {width: 768, height: 1024}, hasTouch: true}},
    {name: 'phone', use: {...chrome, viewport: {width: 390, height: 844}, hasTouch: true, isMobile: true}},
  ],
  webServer: {
    command: 'node e2e/journeys/serve.mjs',
    cwd: ROOT,
    url: `http://127.0.0.1:${PORT}/__health`,
    env: {JOURNEYS_PORT: String(PORT)},
    timeout: 15_000,
  },
});
