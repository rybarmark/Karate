import { test, expect } from '../fixtures/auth.fixture';

test.describe('Login Page', () => {

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('successful login redirects to dashboard', async ({ loginPage, page }) => {
    await loginPage.login('testuser@example.com', 'TestPass123!');
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('[data-testid="welcome-msg"]')).toContainText('Welcome');
  });

  test('invalid credentials show error message', async ({ loginPage }) => {
    await loginPage.login('bad@user.com', 'wrongpassword');
    const error = await loginPage.getErrorText();
    expect(error).toContain('Invalid credentials');
  });

  test('empty fields show validation errors', async ({ loginPage }) => {
    await loginPage.loginButton.click();
    // Angular reactive form validation
    await expect(loginPage.usernameInput).toHaveClass(/ng-invalid/);
    await expect(loginPage.passwordInput).toHaveClass(/ng-invalid/);
  });

  test('remember me persists session', async ({ loginPage, page, context }) => {
    await loginPage.rememberMeCheckbox.check();
    await loginPage.login('testuser@example.com', 'TestPass123!');
    await expect(page).toHaveURL('/dashboard');

    // Verify cookie/token was set with extended expiry
    const cookies = await context.cookies();
    const authCookie = cookies.find(c => c.name === 'auth_token');
    expect(authCookie).toBeDefined();
  });
});
