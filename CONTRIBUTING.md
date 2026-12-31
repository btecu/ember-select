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

## Running visual tests

- `pnpm exec playwright install` – Downloads the browsers, once
- `pnpm test:visual` – Takes the demo application through its states in Chromium, Firefox and WebKit

The screenshots end up in `test-results`.
In CI they are sent to [Argos](https://argos-ci.com), which shows what changed in a pull request, once the repository has an `ARGOS_TOKEN` secret.

## Running the demo application

- `pnpm start`
- Visit the demo application at [http://localhost:4200](http://localhost:4200).

For more information on using ember-cli, visit [https://cli.emberjs.com/release/](https://cli.emberjs.com/release/).
