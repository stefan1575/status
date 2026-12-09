// Runs one test file of either kind and writes a JUnit report of it:
//   node scripts/test.ts <test file> <junit report>
// A browser journey (tests/e2e/) runs in Playwright, against the app built just before and served
// on a free port of its own, and anything else in Vitest.
// .orchestrator.json names this as the repo's `test`, which a run uses to try a reviewer's finding.
import { run, testEnv } from './run.ts'

const [given, junit] = process.argv.slice(2)
if (!given || !junit) {
  console.error('usage: node scripts/test.ts <test file> <junit report>')
  process.exit(2)
}
const file = given.split('\\').join('/')

const passed = file.startsWith('tests/e2e/')
  ? run(process.execPath, ['node_modules/vite/bin/vite.js', 'build']) &&
    run(
      process.execPath,
      [
        'node_modules/@playwright/test/cli.js',
        'test',
        file,
        '--reporter=list,junit',
      ],
      { ...(await testEnv()), PLAYWRIGHT_JUNIT_OUTPUT_NAME: junit },
    )
  : run(process.execPath, [
      'node_modules/vitest/vitest.mjs',
      'run',
      file,
      '--reporter=default',
      '--reporter=junit',
      `--outputFile.junit=${junit}`,
    ])
process.exitCode = passed ? 0 : 1
