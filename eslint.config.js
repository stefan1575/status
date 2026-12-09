//  @ts-check
import { tanstackConfig } from '@tanstack/eslint-config'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

import {
  CLOCK_IN_TESTS,
  EARLY_READS,
  RAW_CONTROLS,
  RERUNS,
  SHARED_STATE,
  SLEEPS,
  SWALLOWED_ERRORS,
  TIMEOUTS,
  TIMERS_IN_FAKES,
  UNCHECKED_INPUT,
} from './eslint-rules/banned.js'
import comments from './eslint-rules/comments.js'
import doors from './eslint-rules/doors.js'

// A later block's `no-restricted-syntax` replaces an earlier block's, so each group of files gets
// its whole list here. The lists and what each catches are in eslint-rules/banned.js.
const banned = (...lists) => ['error', ...lists.flat()]

export default tseslint.config(
  {
    ignores: [
      'dist',
      '.output',
      '.proof',
      '.tanstack',
      'src/routeTree.gen.ts',
      // The config files, which the starter leaves out of type-aware lint.
      'eslint.config.js',
      'prettier.config.js',
      'eslint-rules',
    ],
  },
  // The starter's own rules.
  ...tanstackConfig,
  {
    rules: {
      'import/no-cycle': 'off',
      'import/order': 'off',
      'sort-imports': 'off',
      '@typescript-eslint/array-type': 'off',
      '@typescript-eslint/require-await': 'off',
      'pnpm/json-enforce-catalog': 'off',
      // Style rules that can't fix themselves don't block: a name or a shadowed name is review's.
      '@typescript-eslint/naming-convention': 'off',
      'no-shadow': 'off',
    },
  },
  {
    // A comment can't switch a rule off: the only way past a check is to change this file.
    linterOptions: {
      noInlineConfig: true,
      reportUnusedDisableDirectives: 'error',
    },
    plugins: { comments },
    rules: { 'comments/no-switching-off': 'error' },
  },
  {
    extends: [...tseslint.configs.recommendedTypeChecked],
    files: ['**/*.{ts,tsx}'],
    // The starter's config already gives the parser the project, for the type-aware rules.
    plugins: { 'jsx-a11y': jsxA11y, 'react-hooks': reactHooks },
    // The repo's own button is a button, so the rules for one hold for it.
    settings: {
      'jsx-a11y': {
        components: { ActionButton: 'button', ActionForm: 'form' },
      },
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // Pages a keyboard and a screen reader can use. The browser journeys check the rest with axe.
      ...jsxA11y.flatConfigs.recommended.rules,
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
      '@typescript-eslint/switch-exhaustiveness-check': [
        'error',
        {
          considerDefaultExhaustiveForUnions: false,
          requireDefaultForNonUnion: true,
        },
      ],
      '@typescript-eslint/no-floating-promises': 'error',
      // What a promise rejects with is unknown: `.catch((e: Error) => …)` only claims otherwise.
      '@typescript-eslint/use-unknown-in-catch-callback-variable': 'error',
      '@typescript-eslint/consistent-type-assertions': [
        'error',
        { assertionStyle: 'never' },
      ],
      '@typescript-eslint/no-non-null-assertion': 'error',
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { doors },
    rules: {
      'doors/only-through-door': 'error',
      'no-restricted-syntax': banned(
        SWALLOWED_ERRORS,
        UNCHECKED_INPUT,
        RAW_CONTROLS,
      ),
    },
  },
  {
    // The one file that holds the real button and form, which every other control goes through.
    files: ['src/ui/action.tsx'],
    rules: {
      'no-restricted-syntax': banned(SWALLOWED_ERRORS, UNCHECKED_INPUT),
    },
  },
  {
    // Tests own their world: none waits a fixed time, raises a limit, runs again until it passes,
    // leans on another test's leftovers, or reads the clock.
    files: [
      'tests/**/*.{ts,tsx}',
      'src/test/**',
      'src/**/*.{test,spec}.{ts,tsx}',
    ],
    ignores: ['tests/fakes/**'],
    rules: {
      'no-restricted-syntax': banned(
        SLEEPS,
        TIMEOUTS,
        RERUNS,
        SHARED_STATE,
        CLOCK_IN_TESTS,
      ),
    },
  },
  {
    // A journey waits for what it expects. It never reads the page once and goes by what it saw.
    files: ['tests/e2e/**/*.ts'],
    rules: {
      'no-restricted-syntax': banned(
        SLEEPS,
        TIMEOUTS,
        RERUNS,
        SHARED_STATE,
        CLOCK_IN_TESTS,
        EARLY_READS,
      ),
    },
  },
  {
    // A fake is a server of its own, so it keeps state between calls. It changes only when called.
    files: ['tests/fakes/**'],
    rules: { 'no-restricted-syntax': banned(TIMERS_IN_FAKES, CLOCK_IN_TESTS) },
  },
  {
    // The runners keep their own limits and run each test once.
    files: ['playwright.config.ts', 'vitest.config.ts'],
    rules: { 'no-restricted-syntax': banned(TIMEOUTS, RERUNS) },
  },
)
