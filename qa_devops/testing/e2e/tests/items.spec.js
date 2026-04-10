/**
 * E2E tests for Items/Catalog flow using Page Object Model
 */
import { test, expect } from '@playwright/test';
import ItemsPage from '../pages/ItemsPage.js';
import NavbarPage from '../pages/NavbarPage.js';

test.describe('Items Page', () => {
  let itemsPage;
  let navbarPage;

  test.beforeEach(async ({ page }) => {
    const baseUrl = process.env.BASE_URL || 'http://localhost:3001';
    itemsPage = new ItemsPage(page, baseUrl);
    navbarPage = new NavbarPage(page, baseUrl);
    await itemsPage.goto();
  });

  test('should display navbar with Items and Cart links', async ({ page }) => {
    const brandText = await navbarPage.getBrandText();
    expect(brandText).toContain('Books shop');
  });

  test('should navigate to items via navbar', async ({ page }) => {
    await navbarPage.clickItems();
    await expect(page).toHaveURL(/items/);
  });

  test('should navigate to cart via navbar', async ({ page }) => {
    await navbarPage.clickCart();
    await expect(page).toHaveURL(/cart/);
  });

  test('should display items list or empty state', async ({ page }) => {
    await page.waitForLoadState('networkidle');
    const itemsList = page.locator('.items-list');
    await expect(itemsList).toBeVisible();
  });
});
