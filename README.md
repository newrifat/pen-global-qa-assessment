# SauceDemo QA automation

[![Tests](https://github.com/newrifat/pen-global-qa-assessment/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/newrifat/pen-global-qa-assessment/actions/workflows/tests.yml)

Automated tests written in TypeScript with [Playwright](https://playwright.dev), using the Page Object Model:

- **UI:** adding products to the cart and checking out on <https://www.saucedemo.com>
- **API:** scenarios for a `POST /login` authentication request
- **AI QA agents:** plan, write, repair and review tests from [Claude Code](https://code.claude.com/docs)

## Use of AI

The test code and documentation in this repository were written with [Claude Code](https://code.claude.com/docs), an AI coding tool, at the repository owner's direction. The owner identified the two defects listed under [Known defects](#known-defects). The commit history shows Claude as author.

## Requirements

| Dependency | Version | Notes |
|---|---|---|
| [Node.js](https://nodejs.org) | 20 or newer | includes npm |
| Internet access | | the UI tests use the live site |
| Playwright, TypeScript | pinned in `package.json` | installed by `npm install` |
| Chromium | matches Playwright | installed by the command below |
| Claude Code | optional | only for the AI agents, not for running tests |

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
| `npm run test:smoke` | the two most important tests |
| `npm run test:watch` | Playwright's UI mode: run tests and step through each one |
| `npm run test:headed` | UI tests in a visible browser |
| `npm run typecheck` | checks the TypeScript |
| `npm run report` | opens the HTML report of the last run |

**Expected result: 26 passed.** Two of those are known defects, explained next.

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

## Pipeline

[GitHub Actions](https://github.com/newrifat/pen-global-qa-assessment/actions/workflows/tests.yml) runs on every push and pull request, and can be started by hand with **Run workflow**. It has two jobs that run in parallel:

- **Type check and API tests**
- **UI tests on saucedemo.com**, in headless Chromium

The HTML report is attached to each run as `html-report`. The pipeline is defined in `.github/workflows/tests.yml`.

## AI QA agents

The tests are ordinary Playwright code and run without any AI. The agents help to write and maintain them.

| Agent | Role | Source |
|---|---|---|
| `playwright-test-planner` | explores the site and writes a test plan in `specs/` | Playwright |
| `playwright-test-generator` | turns a plan into tests, trying each step in a real browser | Playwright |
| `playwright-test-healer` | debugs failing tests and repairs stale ones | Playwright |
| `qa-api-tester` | designs and automates API scenarios | this project |
| `qa-bug-reporter` | reproduces a failure and writes a bug report if the site is at fault | this project |
| `qa-test-reviewer` | reviews new tests without editing them | this project |

To use them, start Claude Code in the project folder with `claude`, and approve the `playwright-test` server when asked. It gives the agents a browser and the test runner. Then ask, for example:

```text
/qa-cycle sorting products by price
```

`/qa-cycle` runs the agents in order: plan, your approval, generate, heal, review. You can also call one directly:

```text
Use the playwright-test-healer agent to fix tests/ui/cart.spec.ts
```

`CLAUDE.md` holds the rules that all agents follow. The most important: an agent may repair a stale test, but must not weaken an assertion to hide a defect. Review what the agents write before you commit it.

After a Playwright update, run `npm run agents:update` to refresh the three Playwright agents.

## Structure

```
src/pages/      page objects: locators and actions, no assertions
src/api/        login client and local stub
src/data/       users, products, customer
src/fixtures/   ready-to-use pages and clients for the tests
tests/ui/       cart, checkout, checkout-cancel/ and the agents' seed test
tests/api/      login.spec.ts
specs/          test plans written with the planner's tools
docs/           API contract and test report
.claude/        agents, the /qa-cycle command, Playwright skills
.mcp.json       connects the agents to Playwright
CLAUDE.md       rules for the agents
```

Each test logs in with its own browser context, so tests are independent and run in parallel. CI retries a test only when the browser or network breaks, never after a failed assertion. Amounts are compared in cents to avoid rounding errors.

See [docs/TEST-REPORT.md](docs/TEST-REPORT.md) for the results.
