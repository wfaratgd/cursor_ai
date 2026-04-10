/**
 * E2E tests for Cart flow using Page Object Model
 * Flow: add item from catalog -> verify in cart -> check Login to checkout (only visible when cart has items)
 */
import { test, expect } from '@playwright/test';
import CartPage from '../pages/CartPage.js';
import ItemsPage from '../pages/ItemsPage.js';

test.describe('Cart Page', () => {
  const baseUrl = process.env.BASE_URL || 'http://localhost:3001';

  test('should display cart container', async ({ page }) => {
    const cartPage = new CartPage(page, baseUrl);
    await cartPage.goto();
    await cartPage.waitForCartToLoad();
    await expect(page.locator('.cart-container')).toBeVisible();
  });

  test('should display Cart Items heading', async ({ page }) => {
    const cartPage = new CartPage(page, baseUrl);
    await cartPage.goto();
    await expect(page.getByRole('heading', { name: /Cart Items/ })).toBeVisible();
  });

  test('when not logged in: add item to cart, verify it appears, then show Login to checkout', async ({ page }) => {
    const itemsPage = new ItemsPage(page, baseUrl);
    const cartPage = new CartPage(page, baseUrl);

    await itemsPage.goto();
    await itemsPage.addFirstItemToCart();

    await cartPage.goto();
    await cartPage.waitForCartToLoad();

    const loginVisible = await cartPage.isLoginToCheckoutVisible();
    expect(loginVisible).toBe(true);
  });
});
