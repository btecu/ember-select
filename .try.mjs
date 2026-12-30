export default {
  scenarios: [
    {
      name: 'ember-lts-6.12',
      npm: {
        devDependencies: {
          'ember-source': 'npm:ember-source@~6.12.0',
        },
      },
    },
    {
      name: 'ember-lts-7.4',
      npm: {
        devDependencies: {
          'ember-source': 'npm:ember-source@~7.4.0',
        },
      },
    },
    {
      name: 'ember-release',
      npm: {
        devDependencies: {
          'ember-source': 'npm:ember-source@latest',
        },
      },
    },
    {
      name: 'ember-beta',
      npm: {
        devDependencies: {
          'ember-source': 'npm:ember-source@beta',
        },
      },
    },
    {
      name: 'ember-canary',
      npm: {
        devDependencies: {
          'ember-source': 'npm:ember-source@alpha',
        },
      },
    },
  ],
};
