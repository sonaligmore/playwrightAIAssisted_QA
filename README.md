# Playwright AI-assisted test automation

A TypeScript and Playwright test workspace following the project conventions in
[`copilot-instructions.md`](./copilot-instructions.md). Tests are organized by
feature under `tests/`, with page objects, fixtures, test data, and utilities in
their own directories. The suite covers all 39 SauceDemo UI cases and 28
Restful-Booker API cases from [`test-cases.md`](./test-cases.md). Known demo
application defects are recorded as regression assertions. Related UI
validation and sorting cases are grouped into multi-step tests, so the 39 UI
scenarios are covered by 31 Playwright tests. Related Restful-Booker scenarios
are also grouped into steps, covering 28 API cases in 21 Playwright tests.

## Requirements

- Node.js 22 or later
- npm
- Network access to the SauceDemo and Restful-Booker public demo sites

## Setup

```bash
npm ci
npx playwright install
cp .env.example .env
cp test-data/credentials.example.csv test-data/credentials.csv
```

Fill `test-data/credentials.csv` with the account usernames and passwords. The
CSV uses the same account names and columns as
`test-data/credentials.example.csv`. The tests load credentials from the CSV
and report a clear error if it is missing or incomplete. Because GitHub Actions
checks out the repository before testing, the CSV must be available in the
repository for CI runs. Only use non-sensitive demo/test credentials in this
tracked file; do not put private or production credentials in source control.
`BASE_URL` and `API_BASE_URL` default to the public demo URLs.

Configure the `BASE_URL` and `API_BASE_URL` repository variables if you need to
override the public demo URLs.

## Commands

```bash
npm test              # Run the full suite headlessly
npm run test:smoke     # Run tests tagged @smoke
npm run test:headed    # Run with a visible browser
npm run test:ui        # Open Playwright's UI mode
npm run report         # Open the latest HTML report
npm run allure:generate # Generate the Allure report after a test run
npm run allure:open     # Open the generated Allure report
npm run lint           # Run ESLint
npm run typecheck      # Run the TypeScript compiler
```

Playwright writes Allure results to `allure-results/` on every run. Run
`npm run allure:generate` after the tests to create the HTML report in
`allure-report/`. GitHub Actions generates the report and includes it with the
test artifacts.

## Project layout

```text
tests/
  ui/
  api/
pages/
fixtures/
test-data/
  credentials.example.csv
utils/
playwright.config.ts
.env.example
.github/workflows/playwright.yml
```

The GitHub Actions workflow runs tagged smoke tests on pushes and pull requests.
Manual runs execute the full suite by default; enter a tag such as `@smoke` to
run only matching tests.
