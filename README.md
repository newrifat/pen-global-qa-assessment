# SauceDemo QA automation

Automated tests written in TypeScript with [Playwright](https://playwright.dev), using the Page Object Model:

- **UI:** adding products to the cart and checking out on <https://www.saucedemo.com>
- **API:** scenarios for a `POST /login` authentication request

## Requirements

| Dependency | Version | Notes |
|---|---|---|
| [Node.js](https://nodejs.org) | 20 or newer | includes npm |
| Internet access | | the UI tests use the live site |
| Playwright, TypeScript | pinned in `package.json` | installed by `npm install` |
| Chromium | matches Playwright | installed by the command below |

No accounts or keys are needed. The SauceDemo credentials are public and shown on its login page.

## Setup

```bash
git clone https://github.com/newrifat/pen-global-qa-assessment.git
cd pen-global-qa-assessment
npm install
npx playwright install chromium
```

On Linux, use `npx playwright install --with-deps chromium` to add the system libraries too.

## Run

| Command | What it does |
|---|---|
| `npm test` | runs everything |
| `npm run test:ui` | cart and checkout tests only |
| `npm run test:api` | login API tests only |
| `npm run test:headed` | UI tests in a visible browser |
| `npm run typecheck` | checks the TypeScript |
| `npm run report` | opens the HTML report of the last run |

**Expected result: 23 passed.** Two of those are known defects, explained next.

## Known defects

The site has two bugs that these tests describe:

1. An order can be placed with an empty cart.
2. Customer details made only of spaces are accepted.

The tests assert the *correct* behaviour and are marked `test.fail`, so Playwright expects them to fail and counts that as a pass. The list shows them with `✘`. If the site is fixed, the run goes red with "Expected to fail, but passed", which is the signal to remove `.fail`.

## API tests

There is no real login endpoint to call, so by default the API tests run against a small local stub (`src/api/login-stub.ts`) that implements the contract in [docs/API-LOGIN.md](docs/API-LOGIN.md). They show how the scenarios are automated; they are not evidence about a real service.

To run them against a real service that follows the same contract:

```bash
LOGIN_API_URL=https://your-host LOGIN_API_NAME=user LOGIN_API_PASS=secret npm run test:api
```

API-09 deliberately triggers rate limiting, so use a test environment.

## Structure

```
src/pages/      page objects: locators and actions, no assertions
src/api/        login client and local stub
src/data/       users, products, customer
src/fixtures/   ready-to-use pages and clients for the tests
tests/ui/       cart.spec.ts, checkout.spec.ts
tests/api/      login.spec.ts
docs/           API contract and test report
```

Each test logs in with its own browser context, so tests are independent and run in parallel. Amounts are compared in cents to avoid rounding errors.

See [docs/TEST-REPORT.md](docs/TEST-REPORT.md) for the results.
