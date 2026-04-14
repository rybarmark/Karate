# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Dual-framework QA automation project: **Karate** for REST API testing and **Playwright** for UI/E2E testing, targeting a placeholder Angular SPA backed by a json-server mock API.

## Commands

### Karate (API Tests) — from `karate/`

```bash
mvn test                              # Run all tests (dev env)
mvn test -Dkarate.env=staging         # Target staging environment
mvn test -Dkarate.env=production      # Target production environment
mvn test -Dkarate.tags=@smoke         # Run tagged scenarios only
```

To run a single feature file directly, use the `TestRunner.java` method names via Maven's `-Dtest` flag (quotes required):

```bash
mvn test -Dtest="TestRunner#testUsers"
mvn test -Dtest="TestRunner#testSmoke"
mvn test -Dtest="TestRunner#testAll"
```

### Playwright (UI Tests) — from `playwright/`

```bash
npm install && npx playwright install  # First-time setup
npx playwright test                    # All browsers
npx playwright test --project=chromium # Single browser
npx playwright test tests/login.spec.ts # Single spec file
npx playwright test --ui               # Interactive UI mode
npx playwright test --headed           # Visible browser
npx playwright test --debug            # Pause-on-failure debugging
npx playwright show-report             # Open HTML report
```

### Docker (Full Stack)

```bash
docker-compose up -d    # Start angular-app (4200) + api-mock (3000)
docker-compose down     # Stop all services
```

## Architecture

### Services

| Service | Port | Purpose |
|---|---|---|
| `angular-app` | 4200 | Node/Express placeholder; replace with real Angular app |
| `mock-api` | 3000 | json-server seeded from `mock-api/db.json` |

Playwright auto-starts `angular-app` via `webServer` in `playwright.config.ts` — no manual startup needed for local UI test runs.

### Karate — `karate/`

- **Environment config**: `config/karate-config.js` — sets `apiBaseUrl`, auth credentials, timeouts, and retry policy per environment (`dev`, `staging`, `production`)
- **Test runner**: `src/test/java/runner/TestRunner.java` — JUnit 5 class; each `@Test` method targets a feature file via `@Karate.Test`
- **Features**: `src/test/resources/features/` — `auth.feature`, `users.feature`, and `common/auth-header.feature` (reusable auth, marked `@ignore`)
- **Test data**: `src/test/resources/data/users.json`
- **Auth reuse**: All features that need an auth token call `common/auth-header.feature` via `call read('classpath:features/common/auth-header.feature')`

### Playwright — `playwright/`

- **Page Object Model**: `pages/` — `LoginPage` and `DashboardPage`; locators use `data-testid` attributes
- **Fixtures**: `fixtures/auth.fixture.ts` exports `loginPage`, `dashboardPage`, and `authenticatedPage` (pre-logged-in); tests import from this fixture instead of `@playwright/test` directly
- **API helper**: `utils/api-helper.ts` — direct API calls for test setup/teardown (bypasses UI)
- **Multi-browser**: Config runs Chromium, Firefox, WebKit, and Pixel 5 mobile by default; CI uses single worker with 2 retries
- **Reports**: HTML at `playwright-report/`, JUnit XML at `results/junit.xml`

## Environment Configuration

- **Karate env**: Set via `-Dkarate.env=<env>` or `KARATE_ENV` env var; defaults to `dev` (`localhost:3000/api`)
- **Playwright base URL**: Set via `BASE_URL` env var; defaults to `localhost:4200`
- Staging/production credentials should use `karate.properties['auth.user']` / `karate.properties['auth.pass']` — never hardcode

## Key Customization Points

Before running against a real app, update:
1. `data-testid` selectors in `playwright/pages/` to match actual Angular component attributes
2. `apiBaseUrl` in `karate/config/karate-config.js` for staging/production
3. `baseURL` in `playwright/playwright.config.ts` for non-local environments
4. Replace `angular-app/server.js` placeholder with real Angular project
