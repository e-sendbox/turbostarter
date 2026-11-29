import { fileURLToPath } from 'node:url';

const tokensCss = fileURLToPath(new URL('./packages/tokens/src/tokens.css', import.meta.url));

export default {
  plugins: ['stylelint-value-no-unknown-custom-properties'],
  rules: {
    'at-rule-no-unknown': [
      true,
      {
        ignoreAtRules: [
          'apply',
          'config',
          'custom-variant',
          'layer',
          'plugin',
          'reference',
          'source',
          'theme',
          'utility',
          'variant',
        ],
      },
    ],
    'csstools/value-no-unknown-custom-properties': [true, { importFrom: [tokensCss] }],
  },
};
