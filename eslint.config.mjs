import { dirname } from 'path'
import { fileURLToPath } from 'url'
import { FlatCompat } from '@eslint/eslintrc'
import prettierPlugin from 'eslint-plugin-prettier'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const compat = new FlatCompat({
  baseDirectory: __dirname,
})

const eslintConfig = [
  ...compat.extends('next/core-web-vitals', 'next/typescript', 'prettier'),
  {
    ignores: ['node_modules/**', '.next/**', 'out/**', 'build/**', 'next-env.d.ts'],
  },
  {
    plugins: {
      prettier: prettierPlugin,
    },
    rules: {
      // Запрет на export *
      'no-restricted-syntax': [
        'error',
        {
          selector: 'ExportAllDeclaration',
          message: 'Export * запрещён по локальным правилам проекта',
        },
      ],
      // Запрет импортов во внутренности чужих слайсов: разрешаем только публичное API
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@features/*/*', '@entities/*/*', '@widgets/*/*', '@pages/*/*'],
              message: 'Импортируйте только из публичного API слайса (корневой index.ts)',
            },
          ],
        },
      ],
      // Интеграция с Prettier — форматные несоответствия как ошибки
      'prettier/prettier': ['error'],
      // TailwindCSS правила временно отключены из-за несовместимости с v4
    },
  },
  {
    files: ['**/*.test.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      'prefer-const': 'off',
    },
  },
]

export default eslintConfig
