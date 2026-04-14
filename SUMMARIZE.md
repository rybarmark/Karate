# QA Automation Project — Summary

## What Was Fixed

### 1. Malformed `{angular-app` directory renamed to `angular-app`
The directory was created with a leading `{` (shell brace-expansion artifact).
Renamed to `angular-app/` so Docker and all path references resolve correctly.

### 2. Missing Angular app — placeholder created
**New files:** `angular-app/server.js`, `angular-app/package.json`, `angular-app/Dockerfile`

A minimal Node.js/Express server now serves:
- `GET /login` — HTML page with all `data-testid` attributes expected by `login.page.ts`
- `GET /dashboard` — HTML page with all `data-testid` attributes expected by `dashboard.page.ts`
- `/api/auth/login`, `/api/auth/refresh`, `/api/users` (CRUD), `/api/search` — mock API endpoints

This placeholder makes both Docker and local Playwright runs functional immediately.
All `data-testid` values are intentionally minimal — replace with real Angular components.

### 3. Missing mock API database created
**New files:** `mock-api/db.json`, `mock-api/routes.json`

`db.json` seeds 5 users and an auth entry for json-server.
`routes.json` maps `/api/*` paths so Karate tests can call `/api/users`, `/api/auth/login`, etc.
`docker-compose.yml` updated to mount `routes.json` and pass `--routes` to json-server.

### 4. `docker-compose.yml` — routes.json mount added
The `api-mock` service now starts with `--routes /data/routes.json` so the `/api/` prefix
is correctly routed by json-server.

### 5. `playwright/playwright.config.ts` — webServer command fixed
Changed from `cd ../angular-app && npm start` to also run `npm install --prefer-offline`
so a fresh clone (no `node_modules`) works without a manual pre-step.
Added a TODO comment marking where to switch to `ng serve` once the real app exists.

### 6. `playwright/tests/dashboard.spec.ts` — mobile-viewport test fixed
The "responsive layout" test navigated to `/dashboard` without authenticating first,
which would cause an immediate redirect to `/login`.
Fixed: viewport is now set before login, then the `loginPage` fixture performs auth.

### 7. Missing `playwright/tsconfig.json` added
TypeScript compiler config for the Playwright suite (strict mode, ES2022, commonjs).

### 8. Missing `.gitignore` added
Covers Node modules, Playwright reports, Karate/Maven `target/`, Angular dist, `.env` files,
and common IDE/OS artifacts.

---

## What Still Needs Customization Before Real Tests Run

### A. Replace `apiBaseUrl` in `karate/config/karate-config.js`
```js
// current (dev):
apiBaseUrl: 'http://localhost:3000/api'

// staging — replace example.com with the real staging host:
config.apiBaseUrl = 'https://staging-api.YOUR-DOMAIN.com/api';

// production — same:
config.apiBaseUrl = 'https://api.YOUR-DOMAIN.com/api';
```

### B. Replace `baseURL` in `playwright/playwright.config.ts`
```ts
// current:
baseURL: process.env.BASE_URL || 'http://localhost:4200',
```
For staging/CI set the environment variable:
```
BASE_URL=https://staging.YOUR-DOMAIN.com
```
or hard-code the staging URL for non-local runs.

### C. Replace `data-testid` selectors in the page objects
Once the real Angular components exist, update the selectors in:

| File | Selectors to update |
|------|---------------------|
| `playwright/pages/login.page.ts` | `username`, `password`, `login-btn`, `error-message`, `remember-me` |
| `playwright/pages/dashboard.page.ts` | `welcome-msg`, `user-menu`, `logout-btn`, `stats-card`, `search-input`, `data-table` |
| `playwright/tests/dashboard.spec.ts` | `mobile-menu`, `sidebar` (responsive test) |

Add the matching `data-testid="..."` attributes to the Angular templates, for example:
```html
<!-- login.component.html -->
<input data-testid="username" formControlName="email" />
<input data-testid="password" formControlName="password" type="password" />
<button data-testid="login-btn" type="submit">Sign In</button>
<div data-testid="error-message">{{ errorMessage }}</div>
<input data-testid="remember-me" type="checkbox" formControlName="rememberMe" />
```

### D. Replace the `angular-app` placeholder with the real Angular application
1. Delete `angular-app/server.js`, `angular-app/package.json` (placeholder).
2. Scaffold or copy the real Angular project into `angular-app/`.
3. Update `angular-app/Dockerfile` to a proper multi-stage build (see comments in that file).
4. Update `playwright.config.ts` `webServer.command` to `ng serve` or `npm start`.

### E. Consider extracting credentials to environment variables / CI secrets
Currently `testuser@example.com` / `TestPass123!` are hard-coded in:
- `karate/config/karate-config.js` (dev env)
- `playwright/fixtures/auth.fixture.ts`
- `playwright/tests/login.spec.ts`

For staging/production, move these to `.env` (local, git-ignored) or CI secret variables.

---

## Quick Start (after setup)

### Local — Playwright only
```bash
cd playwright
npm install
npx playwright install
# In a separate terminal: cd ../angular-app && npm install && npm start
npx playwright test
```

### Local — Karate only (requires Java 17 + Maven)
```bash
# Ensure json-server is running:
npx json-server mock-api/db.json --routes mock-api/routes.json --port 3000
cd karate
mvn test -Dkarate.env=dev
```

### Full stack via Docker
```bash
docker-compose up --build
```

---

*Last updated: 2026-03-17*
