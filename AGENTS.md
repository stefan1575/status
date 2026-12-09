# Status

A TanStack Start app, built with Bun. It shows where agent runs stand, read from what T3 Code and
GitHub already keep: it owns no state of its own. These are the repo's own rules. The check holds
most of them: its messages name the fix.

- **One check.** `node scripts/check.ts` installs, then runs formatting, types, lint, the unit
  tests, the build, the browser journeys and the proof rules. It stops at the first step that fails
  and names it. Each run serves the app on a free port of its own, so two checkouts can run it at
  once. CI runs the same command on every push.
- **One test file.** `node scripts/test.ts <test file> <junit report>` runs one unit or journey
  file the same way. `node scripts/dev.ts` runs the app to click through.
- **Rules.** Lint holds what a test and the app may not do, such as a sleep, a raised time limit, a
  dropped error or a server function that takes data unparsed (`eslint-rules/banned.js`). No comment
  switches a check off. If a rule fails correct code, say so and stop: the exception goes in
  `eslint.config.js`, which a ticket doesn't change.
- **Controls.** A button is an `ActionButton` and a form is an `ActionForm` (`src/ui/action.tsx`).
  They stay off until the page is ready and while their own work runs, and a failure shows on the
  page. Give `onClick` the work's promise, so the button knows when it ends.
- **Doors.** Each outside contact (server functions, secrets, network, other programs, clock,
  writing a time) has one module it must go through. `eslint-rules/doors.js` lists them, and lint
  names the door to use. An outside service or program, such as the `t3` CLI or GitHub, gets a
  module of its own in `src/server/` and a fake in `tests/fakes/`, added by the ticket that first
  talks to it. No test reads a real run, spends real money or sends anything real.
- **Time.** Code that needs the time is given it as an argument. Only `src/lib/clock.ts` reads the
  clock and writes a time, in a time zone it's given.
- **Proof.** Every change someone could see gets a journey in `tests/e2e/`: a browser test that
  walks it and calls `shot("name")` at each step a person would look at. The check's last step
  (`tests/proof/`) fails a journey that passes without a screenshot, a journey that's skipped, and
  a screen (a route file with a `component`) that no journey took a screenshot on. Each screenshot
  is also checked for whether everyone can use the page. CI uploads the screenshots, a video of
  each journey and `proof.json`, which lists them, as the `proof` artifact.
