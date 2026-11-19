import reactHooks from 'eslint-plugin-react-hooks';

import base from './base.js';

const recommended = reactHooks.configs.flat?.recommended ?? reactHooks.configs.recommended;

export default [
  ...base,
  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      ...recommended.rules,
    },
  },
];
