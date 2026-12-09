# Playwright – SauceDemo E2E Tests

End-to-end tests for [SauceDemo](https://www.saucedemo.com) written with Playwright and TypeScript.

## Prerequisites

- Node.js 18 or later (`node -v`)
- npm (`npm -v`)
- Git

## Setting up Playwright

These are the commands used to create the project from scratch:

```bash
mkdir playwright
cd playwright
npm init playwright@latest
```

During `npm init playwright@latest` the following options were chosen:

- Language: **TypeScript**
- Tests folder: **tests**
- Add a GitHub Actions workflow: **No**
- Install Playwright browsers: **Yes**

This installs `@playwright/test`, creates `playwright.config.ts`, the `tests/` folder and downloads the browsers.

To set up an existing clone of this repo:

```bash
git clone https://github.com/Aanuj0111/playwright.git
cd playwright
npm install
npx playwright install
```

On Linux CI machines, install the browser system dependencies as well:

```bash
npx playwright install --with-deps
```

## Project structure

```
playwright/
├── tests/
│   ├── purchase.spec.ts   # Scenario 1 – login and complete a purchase
│   └── cart.spec.ts       # Scenario 2 – login validation and cart removal
├── playwright.config.ts
├── package.json
└── README.md
```

## Configuration

The test settings are in `playwright.config.ts`. These were changed from the defaults:

| Setting | Value | Purpose |
| --- | --- | --- |
| `baseURL` | `https://www.saucedemo.com` | Lets tests call `page.goto('/')` |
| `testIdAttribute` | `data-test` | SauceDemo uses `data-test` attributes, so `getByTestId()` targets them |
| `screenshot` | `only-on-failure` | Keeps a screenshot when a test fails |
| `trace` | `on-first-retry` | Records a trace when a failed test is retried |

Tests run on Chromium, Firefox and WebKit (the `projects` section). To run in fewer browsers, remove entries from `projects` or pass `--project`.

## Running the tests

| Command | What it does |
| --- | --- |
| `npx playwright test` | Run all tests in all browsers (headless) |
| `npx playwright test --project=chromium` | Run in Chromium only |
| `npx playwright test tests/purchase.spec.ts` | Run a single spec file |
| `npx playwright test -g "Scenario 2"` | Run tests whose title matches |
| `npx playwright test --headed` | Run with the browser window visible |
| `npx playwright test --ui` | Open the interactive UI mode |
| `npx playwright test --debug` | Step through a test with the Playwright Inspector |
| `npx playwright show-report` | Open the HTML report from the last run |

The same commands are available as npm scripts:

```bash
npm test               # all tests, all browsers
npm run test:chromium  # Chromium only
npm run test:headed    # Chromium with the browser visible
npm run test:ui        # UI mode
npm run report         # open the HTML report
```

## Test scenarios

Credentials used: `standard_user` / `secret_sauce`.

### Scenario 1 – Login and complete a successful purchase (`tests/purchase.spec.ts`)

1. Log in with valid credentials and check the Products page is shown.
2. Add **Sauce Labs Backpack** to the cart and check the cart badge shows `1`.
3. Open the cart and check the product is listed.
4. Check out with First Name `John`, Last Name `Tester`, Postal Code `500001`.
5. On the overview page, check the product, item total, and that total = item total + tax.
6. Finish the order and check the message `Thank you for your order!` is shown.

### Scenario 2 – Login validation and cart removal (`tests/cart.spec.ts`)

1. Log in with an invalid username and password and check the error message.
2. Log in with valid credentials and check the Products page is shown.
3. Sort by **Price (low to high)** and check the prices are in ascending order.
4. Add the first two products and check the cart badge shows `2`.
5. Open the cart and check both products are listed.
6. Remove one product and check only the other remains and the badge shows `1`.
7. Click **Continue Shopping** and check the Products page is shown again.

## Reports and failures

After each run, an HTML report is written to `playwright-report/`. Open it with `npx playwright show-report`. Screenshots and traces of failed tests are saved in `test-results/`.
