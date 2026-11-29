import { fileURLToPath } from 'node:url';

import react from '@repo/eslint-config/react';
import tailwindcss from 'eslint-plugin-tailwindcss';

export default [
  ...react,
  tailwindcss.configs.recommended,
  {
    settings: {
      tailwindcss: {
        cssConfigPath: fileURLToPath(new URL('./src/styles.css', import.meta.url)),
      },
    },
    rules: {
      'tailwindcss/no-arbitrary-value': 'error',
    },
  },
];
