module.exports = {
  root: true,
  env: { browser: true, es2020: true },
  extends: [
    'eslint:recommended',
    'plugin:react/recommended',
    'plugin:react/jsx-runtime',
    'plugin:react-hooks/recommended'
  ],
  ignorePatterns: ['dist', '.eslintrc.cjs'],
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module' },
  settings: { react: { version: '18.2' } },
  plugins: ['react-refresh'],
  rules: {
    'react-refresh/only-export-components': [
      'warn',
      { allowConstantExport: true }
    ],
    // This codebase doesn't use PropTypes anywhere; off rather than
    // reporting hundreds of pre-existing warnings unrelated to any change.
    'react/prop-types': 'off',
    // Every existing file does `import React from 'react'` even though the
    // Vite React plugin uses the automatic JSX runtime (React doesn't need
    // to be in scope). That's an established, harmless convention across
    // this codebase, not a bug -- only flag a *different* unused React var.
    'no-unused-vars': ['error', { varsIgnorePattern: '^React$' }]
  }
};
