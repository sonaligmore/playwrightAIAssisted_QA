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
CSV is git-ignored; `credentials.example.csv` documents the expected account
names and columns. `BASE_URL` and `API_BASE_URL` default to the public demo URLs.
The tests load credentials from the CSV and report a clear error if it is
missing or incomplete.

GitHub Actions generates the CSV at run time from repository secrets. Configure
the `BASE_URL` and `API_BASE_URL` repository variables and the credential
secrets used in `.github/workflows/playwright.yml`.

## Commands

```bash
npm test              # Run the full suite headlessly
npm run test:smoke     # Run tests tagged @smoke
npm run test:headed    # Run with a visible browser
npm run test:ui        # Open Playwright's UI mode
npm run report         # Open the latest HTML report
npm run lint           # Run ESLint
npm run typecheck      # Run the TypeScript compiler
```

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

The GitHub Actions workflow runs tagged smoke tests on pushes and pull requests,
and the full suite nightly. Configure the `BASE_URL` and `API_BASE_URL`
repository variables and the credential repository secrets referenced by the
workflow.
