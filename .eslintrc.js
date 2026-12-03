module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    // Destructuring to omit a field (`const {owner: _o, ...rest} = x`) is intentional.
    '@typescript-eslint/no-unused-vars': ['error', {ignoreRestSiblings: true, varsIgnorePattern: '^_', argsIgnorePattern: '^_'}],
    'react-native/no-inline-styles': 'off',
  },
};
