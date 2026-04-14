import { test, expect } from '../fixtures/auth.fixture';

test.describe('Dashboard', () => {

  test('displays stats cards after login', async ({ authenticatedPage }) => {
    const count = await authenticatedPage.getStatsCount();
    expect(count).toBeGreaterThan(0);
  });

  test('search filters table results', async ({ authenticatedPage }) => {
    const initialRows = await authenticatedPage.getTableRowCount();
    await authenticatedPage.search('admin');
    const filteredRows = await authenticatedPage.getTableRowCount();
    expect(filteredRows).toBeLessThan(initialRows);
  });

  test('logout returns to login page', async ({ authenticatedPage, page }) => {
    await authenticatedPage.logout();
    await expect(page).toHaveURL('/login');
  });

  test('data table loads with API response', async ({ authenticatedPage, page }) => {
    // Intercept API call to verify data binding
    const response = await page.request.get('/api/users');
    expect(response.status()).toBe(200);

    const data = await response.json();
    const tableRows = await authenticatedPage.getTableRowCount();
    expect(tableRows).toBe(data.length);
  });

  test('responsive layout on mobile viewport', async ({ loginPage, page }) => {
    // Set viewport before login so the app renders in mobile mode from the start
    await page.setViewportSize({ width: 375, height: 667 });
    await loginPage.goto();
    await loginPage.login('testuser@example.com', 'TestPass123!');
    await expect(page).toHaveURL('/dashboard');
    // Hamburger menu should appear on mobile; sidebar should be collapsed
    await expect(page.locator('[data-testid="mobile-menu"]')).toBeVisible();
    await expect(page.locator('[data-testid="sidebar"]')).not.toBeVisible();
  });
});
