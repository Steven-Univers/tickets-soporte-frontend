import js from '@eslint/js'
import boundaries from 'eslint-plugin-boundaries'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'node_modules', '.agents', 'data']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommendedTypeChecked,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      boundaries,
    },
    settings: {
      'boundaries/include': ['src/**/*'],
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './tsconfig.app.json',
        },
      },
      'boundaries/elements': [
        { type: 'app', pattern: 'app' },
        { type: 'layouts', pattern: 'layouts' },
        { type: 'widgets', pattern: 'widgets' },
        { type: 'module', pattern: 'modules/*', capture: ['module'] },
        { type: 'shared', pattern: 'shared' },
        { type: 'assets', pattern: 'assets' },
        { type: 'test', pattern: 'test' },
      ],
    },
    rules: {
      ...boundaries.configs.recommended.rules,
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            {
              from: { element: { type: 'app' } },
              allow: {
                to: {
                  element: {
                    types: ['layouts', 'widgets', 'shared', 'assets'],
                  },
                },
              },
            },
            {
              from: { element: { type: 'app' } },
              allow: {
                to: {
                  element: {
                    type: 'module',
                    fileInternalPath: 'index.ts',
                  },
                },
              },
            },
            {
              from: { element: { type: 'app' } },
              allow: {
                to: {
                  element: {
                    type: 'module',
                    fileInternalPath: 'pages.ts',
                  },
                },
              },
            },
            {
              from: { element: { type: 'app' } },
              allow: {
                to: {
                  element: {
                    type: 'module',
                    fileInternalPath: 'page/*.tsx',
                  },
                },
              },
            },
            {
              from: { element: { type: 'layouts' } },
              allow: {
                to: {
                  element: { types: ['widgets', 'shared', 'assets'] },
                },
              },
            },
            {
              from: { element: { type: 'layouts' } },
              allow: {
                to: {
                  element: {
                    type: 'module',
                    fileInternalPath: 'index.ts',
                  },
                },
              },
            },
            {
              from: { element: { type: 'widgets' } },
              allow: {
                to: { element: { types: ['shared', 'assets'] } },
              },
            },
            {
              from: { element: { type: 'widgets' } },
              allow: {
                to: {
                  element: {
                    type: 'module',
                    fileInternalPath: 'index.ts',
                  },
                },
              },
            },
            {
              from: { element: { type: 'module' } },
              allow: {
                to: { element: { types: ['shared', 'assets'] } },
              },
            },
            {
              from: {
                element: {
                  type: 'module',
                  captured: {
                    module: '{{ from.element.captured.module }}',
                  },
                },
              },
              allow: {
                to: {
                  element: {
                    type: 'module',
                    captured: {
                      module: '{{ from.element.captured.module }}',
                    },
                  },
                },
              },
            },
            {
              from: { element: { type: 'shared' } },
              allow: {
                to: { element: { types: ['shared', 'assets'] } },
              },
            },
            {
              from: { element: { type: 'test' } },
              allow: {
                to: {
                  element: {
                    types: [
                      'app',
                      'layouts',
                      'widgets',
                      'module',
                      'shared',
                      'assets',
                      'test',
                    ],
                  },
                },
              },
            },
          ],
        },
      ],
    },
  },
  {
    files: ['vite.config.ts'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: {
      globals: globals.node,
    },
  },
])
