import pluginJs from '@eslint/js'
import stylistic from '@stylistic/eslint-plugin'
import pluginRouter from '@tanstack/eslint-plugin-router'
import pluginReact from 'eslint-plugin-react'
import pluginReactHooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
import tseslint from 'typescript-eslint'

export default [
    {
        ignores: [
            '!src/',
            'src/generated/',
        ],
    },
    stylistic.configs.customize({
    // the following options are the default values
        indent: 4,
        quotes: 'single',
        semi: false,
        jsx: true,
    // ...
    }),
    { languageOptions: { globals: globals.browser } },
    pluginJs.configs.recommended,
    ...tseslint.configs.recommended,
    pluginReact.configs.flat.recommended,
    pluginReact.configs.flat['jsx-runtime'],
    {
        plugins: {
            'react-hooks': pluginReactHooks,
        },
        rules: {
            'react/react-in-jsx-scope': 'off',
            ...pluginReactHooks.configs.recommended.rules,
        },
        ignores: ['*.test.tsx'],
    },
    ...pluginRouter.configs['flat/recommended'],
]
