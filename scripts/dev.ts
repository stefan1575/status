// The app on this machine, to click through:
//   node scripts/dev.ts
// It prints the app's address, on a free port of its own, and stops with Ctrl+C.
import { run, testEnv } from './run.ts'

const { APP_PORT: port = '' } = await testEnv()
run(process.execPath, [
  'node_modules/vite/bin/vite.js',
  'dev',
  '--port',
  port,
  '--strictPort',
  '--host',
  '127.0.0.1',
])
