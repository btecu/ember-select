'use strict';

module.exports = {
  extends: 'recommended',
  rules: {
    // By design: `@autofocus` is an option, and the focus is kept in the input on `mousedown`
    'no-autofocus-attribute': false,
    'no-pointer-down-event-binding': false,

    // Remove once fixed
    'no-invalid-interactive': false,
  },
  overrides: [
    {
      // The tests position the component with inline styles
      files: ['**/tests/**'],
      rules: {
        'no-inline-styles': false,
      },
    },
  ],
};
