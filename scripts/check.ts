// The one check: node scripts/check.ts, from a clean checkout. GitHub runs this same command.
//
// It installs, then runs each step in order and stops at the first that fails, naming it. The
// journeys get the app on a free port of this run's own, so two checkouts can run it at once, and
// the runner stops the app when they end. Each tool runs as itself: nothing is cached, skipped or
// counted here.
import { run, testEnv } from './run.ts'

const node = (script: string, args: string[], env?: Record<string, string>) =>
  run(process.execPath, [script, ...args], env)

const steps: [name: string, passes: () => boolean | Promise<boolean>][] = [
  ['install', () => run('bun', ['install', '--frozen-lockfile'])],
  [
    'format',
    () => node('node_modules/prettier/bin/prettier.cjs', ['--check', '.']),
  ],
  ['types', () => node('node_modules/typescript/bin/tsc', ['--noEmit'])],
  [
    'lint',
    () =>
      node('node_modules/eslint/bin/eslint.js', ['.', '--max-warnings', '0']),
  ],
  ['unit tests', () => node('node_modules/vitest/vitest.mjs', ['run'])],
  ['build', () => node('node_modules/vite/bin/vite.js', ['build'])],
  [
    'browser tests',
    async () =>
      node('node_modules/@playwright/test/cli.js', ['test'], await testEnv()),
  ],
  ['proof', () => run('bun', ['tests/proof/check.ts'])],
]

let failed: string | null = null
for (const [name, passes] of steps) {
  console.log(`\ncheck: ${name}`)
  if (!(await passes())) {
    failed = name
    break
  }
}

if (failed) {
  console.error(`\ncheck: failed at the ${failed} step.`)
  process.exitCode = 1
} else {
  console.log('\ncheck: passed.')
}
