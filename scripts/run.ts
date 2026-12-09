// What the check, one test file and the dev server share. Only Node's built-ins are imported here
// and in what imports this: the check runs before the install.
import { spawnSync } from 'node:child_process'
import { createServer } from 'node:net'

/** Runs a program of the repo's, and says whether it succeeded. */
export function run(
  program: string,
  args: string[],
  env: Record<string, string> = {},
): boolean {
  const result = spawnSync(program, args, {
    stdio: 'inherit',
    env: { ...process.env, ...env },
    windowsHide: true,
  })
  if (result.error) throw result.error
  return result.status === 0
}

/** A port nothing is listening on, so two checkouts that run at once never meet. */
export function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = createServer()
    server.on('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      server.close(() => {
        if (typeof address === 'object' && address) resolve(address.port)
        else reject(new Error('The system gave no free port.'))
      })
    })
  })
}

/** What the journeys and the app under test are told: this run's own port. */
export const testEnv = async (): Promise<Record<string, string>> => ({
  APP_PORT: String(await freePort()),
})
