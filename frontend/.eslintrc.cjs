// ============================================
// FILE: frontend/.eslintrc.cjs
// ESLint configuration for frontend code quality (local to frontend folder)
// Role: Configure ESLint rules for the frontend React/Vite project.
// Defines: env, parserOptions, plugins, extends and rules used by ESLint.
// Connected to: frontend/src files, IDE, and CI linting steps.
// Responsibilities: Help enforce code quality and consistency during development.
// ============================================
module.exports = {
  root: true,
  env: {
    browser: true,
    es2021: true,
    node: true
  },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
    'plugin:react/jsx-runtime'
  ],
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
    ecmaFeatures: {
      jsx: true
    }
  },
  settings: {
    react: {
      version: 'detect'
    }
  },
  plugins: [
    'react',
    'react-hooks',
    'react-refresh'
  ],
  rules: {
    'react-refresh/only-export-components': 'warn',
    'react/prop-types': 'off',
    'react/react-in-jsx-scope': 'off',
    'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
    'no-console': ['warn', { allow: ['warn', 'error'] }]
  }
}
