# How To Contribute

## Installation

- `git clone <repository-url>`
- `cd ember-select`
- `pnpm install`

## Linting

- `pnpm lint`
- `pnpm lint:fix`

## Building the addon

- `pnpm build`

## Running tests

- `pnpm test` – Runs the test suite on the current Ember version
- `pnpm test --launch "Headless Firefox"` – Runs the test suite in Firefox
- `pnpm start` – Runs the test suite in "watch mode", at [http://localhost:4200/tests/](http://localhost:4200/tests/)

The tests run against the source, so the addon does not have to be built first.
Other Ember versions are tested in CI, from the scenarios in `.try.mjs`.

## Running the demo application

- `pnpm start`
- Visit the demo application at [http://localhost:4200](http://localhost:4200).

For more information on using ember-cli, visit [https://cli.emberjs.com/release/](https://cli.emberjs.com/release/).
