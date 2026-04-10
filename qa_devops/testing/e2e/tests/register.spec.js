/**
 * E2E tests for Register flow using Page Object Model
 */
import { test, expect } from '@playwright/test';
import RegisterPage from '../pages/RegisterPage.js';

test.describe('Register Page', () => {
  let registerPage;

  test.beforeEach(async ({ page }) => {
    registerPage = new RegisterPage(page, process.env.BASE_URL || 'http://localhost:3001');
    await registerPage.goto();
  });

  test('should display registration form', async ({ page }) => {
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[placeholder="Enter first name"]')).toBeVisible();
    await expect(page.locator('input[placeholder="Enter last name"]')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Submit' })).toBeVisible();
  });

  test('should have link to login page', async ({ page }) => {
    await page.click('a[href*="login"]');
    await expect(page).toHaveURL(/login/);
  });

  test('should display Create an account heading', async ({ page }) => {
    await expect(page.getByRole('heading', { name: /Create an account/ })).toBeVisible();
  });
});
