// What every journey needs: the screenshots that are its proof, and a check that the page is usable.
// A journey takes a screenshot with `shot` at each step a person would look at. The check fails a
// journey that passes without one, and a screen no journey took one on: tests/proof/proof.ts.
import AxeBuilder from '@axe-core/playwright'
import { expect, test as base } from '@playwright/test'
import type { Page } from '@playwright/test'

/** A screenshot of the journey's page, or of another page it opened, such as a second person's. */
type Shoot = (name: string, of?: Page) => Promise<void>

/** Every fade and slide on the page has ended, so what's shown is what a person ends up looking at. */
const settled = (page: Page) =>
  page.evaluate(async () => {
    const ending = document
      .getAnimations()
      .filter((a) => Number(a.effect?.getComputedTiming().endTime) !== Infinity)
    await Promise.allSettled(ending.map((a) => a.finished))
  })

/** What a keyboard or a screen reader can't use on the page as it is now: WCAG 2.2, levels A and AA. */
async function unusable(page: Page) {
  await settled(page)
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  return violations.flatMap((v) =>
    v.nodes.map(
      (n) => `${v.id}: ${v.help}. ${n.failureSummary ?? ''}
  ${n.html}`,
    ),
  )
}

export const test = base.extend<{ shot: Shoot; usable: undefined }>({
  shot: async ({ page }, provide, info) => {
    const taken: { name: string; file: string; screen: string }[] = []
    await provide(async (name, of = page) => {
      const file = info.outputPath(
        `${String(taken.length + 1).padStart(2, '0')}-${name}.png`,
      )
      await settled(of)
      await of.screenshot({ path: file, fullPage: false })
      taken.push({ name, file, screen: new URL(of.url()).pathname })
      // What a person is shown, everyone can use.
      expect(await unusable(of), `Not usable by everyone at "${name}"`).toEqual(
        [],
      )
    })
    // The proof reporter reads this list: tests/proof/reporter.ts.
    await info.attach('proof', {
      body: JSON.stringify(taken),
      contentType: 'application/json',
    })
  },
  // On for every journey, so none has to remember: the page it ends on is one everyone can use.
  usable: [
    async ({ page }, provide, info) => {
      await provide(undefined)
      if (info.status !== 'passed') return
      expect(
        await unusable(page),
        'Not usable by everyone where the journey ended',
      ).toEqual([])
    },
    { auto: true },
  ],
})
export { expect }

export const unique = (name: string) =>
  `${name} ${crypto.randomUUID().slice(0, 6)}`
