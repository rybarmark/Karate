import { type Locator, type Page, expect } from '@playwright/test';

export class DashboardPage {
  readonly page: Page;
  readonly welcomeMessage: Locator;
  readonly userMenu: Locator;
  readonly logoutButton: Locator;
  readonly statsCards: Locator;
  readonly searchInput: Locator;
  readonly dataTable: Locator;

  constructor(page: Page) {
    this.page = page;
    this.welcomeMessage = page.locator('[data-testid="welcome-msg"]');
    this.userMenu = page.locator('[data-testid="user-menu"]');
    this.logoutButton = page.locator('[data-testid="logout-btn"]');
    this.statsCards = page.locator('[data-testid="stats-card"]');
    this.searchInput = page.locator('[data-testid="search-input"]');
    this.dataTable = page.locator('[data-testid="data-table"]');
  }

  async expectLoaded() {
    await expect(this.welcomeMessage).toBeVisible();
    await expect(this.dataTable).toBeVisible();
  }

  async getStatsCount(): Promise<number> {
    return await this.statsCards.count();
  }

  async search(query: string) {
    await this.searchInput.fill(query);
    // Angular debounce — wait for table to update
    await this.page.waitForResponse(resp =>
      resp.url().includes('/api/search') && resp.status() === 200
    );
  }

  async logout() {
    await this.userMenu.click();
    await this.logoutButton.click();
  }

  async getTableRowCount(): Promise<number> {
    return await this.dataTable.locator('tbody tr').count();
  }
}
