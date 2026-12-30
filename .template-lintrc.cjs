"use strict";

module.exports = {
  extends: "recommended",
  rules: {
    // Remove once fixed
    "no-autofocus-attribute": false,
    "no-invalid-interactive": false,
    "no-pointer-down-event-binding": false,
  },
  overrides: [
    {
      // The tests position the component with inline styles
      files: ["**/tests/**"],
      rules: {
        "no-inline-styles": false,
      },
    },
  ],
};
