// What the starter shows. The first feature's journeys replace this one.
import { expect, test } from './helpers'

test('a visitor opens the app and is welcomed', async ({ page, shot }) => {
  await page.goto('/')
  await expect(
    page.getByRole('heading', { name: 'Welcome to TanStack Start' }),
  ).toBeVisible()
  await shot('home')
})
