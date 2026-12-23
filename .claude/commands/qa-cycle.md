---
description: Plan, generate, heal and review tests for one feature
argument-hint: <feature to test>
---

Create test coverage for: $ARGUMENTS

Run these agents one after another, never in parallel:

1. `playwright-test-planner`: explore the feature with seed `tests/ui/seed.spec.ts` and save
   `specs/<area>.plan.md`. Tell it what the existing tests already cover. Then show me the plan and wait for my approval.
2. `playwright-test-generator`: once per approved test case, with the plan's suite, test name, file, seed and steps.
3. `playwright-test-healer`: only if a new test fails.
4. `qa-bug-reporter`: only if a failure looks like a defect in the site.
5. `qa-test-reviewer`: review everything that changed.

Finish with `npm run typecheck` and `npm test`. Summarise the tests added, the results, and any defects found.
