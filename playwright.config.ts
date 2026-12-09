// Browser journeys against the built app.
// Every run leaves each journey's screenshots in .proof/runs/ and lists them in .proof/proof.json,
// which the check holds to the proof rules (tests/proof/). PROOF=1 also records a video of each journey.
import { defineConfig, devices } from '@playwright/test'

// The check picks the port, so two checkouts can run at once.
function given(name: string): string {
  const value = process.env[name]
  if (!value) {
    throw new Error(
      `${name} isn't set. Journeys run through the check, which builds the app and picks its port: node scripts/check.ts, or node scripts/test.ts <file> <junit> for one file.`,
    )
  }
  return value
}

const app = `http://127.0.0.1:${given('APP_PORT')}`
const proof = Boolean(process.env['PROOF'])

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: '.proof/runs',
  workers: 1,
  forbidOnly: Boolean(process.env['CI']),
  reporter: [['list'], ['./tests/proof/reporter.ts']],
  use: {
    baseURL: app,
    ...devices['Desktop Chrome'],
    viewport: { width: 1440, height: 900 },
    video: proof ? 'on' : 'retain-on-failure',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  webServer: {
    // The app as it was built: the check builds before the journeys, and scripts/test.ts before one file.
    command: `node node_modules/vite/bin/vite.js preview --port ${given('APP_PORT')} --strictPort --host 127.0.0.1`,
    url: app,
  },
})
