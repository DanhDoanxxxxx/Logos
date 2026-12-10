/**
 * LOGOS v4.0.0 — ESLint 9 Flat Configuration
 * Enforces strict unidirectional layering:
 *   data -> core (no UI!) -> ui
 */
const browserGlobals = {
  window: 'readonly',
  document: 'readonly',
  navigator: 'readonly',
  location: 'readonly',
  localStorage: 'readonly',
  sessionStorage: 'readonly',
  indexedDB: 'readonly',
  crypto: 'readonly',
  fetch: 'readonly',
  AbortController: 'readonly',
  TextEncoder: 'readonly',
  TextDecoder: 'readonly',
  URL: 'readonly',
  Blob: 'readonly',
  FileReader: 'readonly',
  btoa: 'readonly',
  atob: 'readonly',
  setTimeout: 'readonly',
  clearTimeout: 'readonly',
  console: 'readonly'
};

const sharedRules = {
  'no-undef': 'error',
  'no-unused-vars': ['warn', { varsIgnorePattern: '^(BUS|STORE|LOGIC|AI_TUTOR|UI|DATA|hasOwnKey)$', argsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^e' }],
  'no-var': 'error',
  'prefer-const': 'warn',
  'eqeqeq': ['error', 'always', { null: 'ignore' }],
  'no-eval': 'error',
  'no-implied-eval': 'error',
  'no-new-func': 'error',
  'no-script-url': 'error'
};

export default [
  {
    ignores: ['node_modules/**', 'js/data/**']
  },
  // Core layer: strictly forbidden from referencing UI
  {
    files: ['js/core/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: {
        ...browserGlobals,
        hasOwnKey: 'readonly',
        DATA: 'readonly',
        BUS: 'readonly',
        STORE: 'readonly',
        LOGIC: 'readonly',
        AI_TUTOR: 'readonly'
      }
    },
    rules: {
      ...sharedRules,
      'no-restricted-globals': ['error', { name: 'UI', message: 'Core layer must not depend on UI; emit an event on BUS instead.' }]
    }
  },
  // UI layer
  {
    files: ['js/ui/**/*.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: {
        ...browserGlobals,
        hasOwnKey: 'readonly',
        DATA: 'readonly',
        BUS: 'readonly',
        STORE: 'readonly',
        LOGIC: 'readonly',
        AI_TUTOR: 'readonly',
        UI: 'readonly'
      }
    },
    rules: sharedRules
  },
  // Service Worker
  {
    files: ['sw.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'script',
      globals: {
        self: 'readonly',
        caches: 'readonly',
        fetch: 'readonly',
        Response: 'readonly',
        URL: 'readonly'
      }
    },
    rules: sharedRules
  },
  // Node scripts & tests
  {
    files: ['scripts/**/*.mjs', 'tests/e2e-browser.spec.mjs'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        process: 'readonly',
        console: 'readonly',
        URL: 'readonly',
        window: 'readonly',
        document: 'readonly',
        STORE: 'readonly',
        UI: 'readonly'
      }
    },
    rules: sharedRules
  },
  {
    files: ['tests/run-tests.js'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'commonjs',
      globals: {
        require: 'readonly',
        __dirname: 'readonly',
        process: 'readonly',
        console: 'readonly',
        Buffer: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
        AbortController: 'readonly',
        URL: 'readonly',
        TextDecoder: 'readonly',
        TextEncoder: 'readonly'
      }
    },
    rules: sharedRules
  }
];
