# QA Automation Project — Playwright + Karate + Angular

## Tech Stack Overview

| Layer          | Tool        | Purpose                                      |
|----------------|-------------|----------------------------------------------|
| Frontend App   | Angular 17+ | SPA under test                               |
| UI/E2E Tests   | Playwright  | Browser automation, visual testing, user flows|
| API Tests      | Karate      | REST/GraphQL testing, mocking, perf testing  |

## Project Structure

```
qa-automation-project/
├── angular-app/               # Angular application (the SUT)
│   └── src/app/
│       ├── app.component.ts
│       └── app.component.html
│
├── playwright/                # UI / E2E test suite
│   ├── playwright.config.ts   # Playwright configuration
│   ├── tests/                 # Test specs
│   │   ├── login.spec.ts
│   │   └── dashboard.spec.ts
│   ├── pages/                 # Page Object Model classes
│   │   ├── login.page.ts
│   │   └── dashboard.page.ts
│   ├── fixtures/              # Custom fixtures & test data
│   │   └── auth.fixture.ts
│   └── utils/                 # Helpers and utilities
│       └── api-helper.ts
│
├── karate/                    # API test suite
│   ├── pom.xml                # Maven configuration
│   ├── config/
│   │   └── karate-config.js   # Global config (env, base URLs)
│   └── src/test/
│       ├── java/runner/
│       │   └── TestRunner.java
│       └── resources/
│           ├── features/      # Karate feature files
│           │   ├── users.feature
│           │   ├── auth.feature
│           │   └── common/
│           │       └── auth-header.feature
│           └── data/
│               └── users.json
│
├── docker-compose.yml         # Spin up Angular + mock API
└── README.md                  # This file
```

## Quick Start

### Prerequisites
- Node.js 18+
- Java 17+ & Maven
- Docker (optional, for containerized runs)

### Playwright (UI Tests)
```bash
cd playwright
npm install
npx playwright install
npx playwright test
npx playwright test --ui    # Interactive UI mode
```

### Karate (API Tests)
```bash
cd karate
mvn test
mvn test -Dkarate.env=staging   # Run against staging
```

### Full Suite via Docker
```bash
docker-compose up -d
cd playwright && npx playwright test
cd ../karate && mvn test
```

## Key Design Decisions

1. **Playwright for UI, Karate for API** — clear separation of concerns
2. **Page Object Model** in Playwright — maintainable, reusable selectors
3. **Karate reusable features** — common auth/headers called from any test
4. **Environment-driven config** — both tools switch envs via single variable
5. **Parallel execution** — both Playwright and Karate support it natively
