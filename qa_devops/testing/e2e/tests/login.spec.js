/**
 * E2E tests for Login flow using Page Object Model
 */
import { test, expect } from '@playwright/test';
import LoginPage from '../pages/LoginPage.js';

test.describe('Login Page', () => {
  let loginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page, process.env.BASE_URL || 'http://localhost:3001');
    await loginPage.goto();
  });

  test('should display login form', async ({ page }) => {
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Submit' })).toBeVisible();
  });

  test('should show validation message when email is empty', async ({ page }) => {
    await loginPage.clickSubmit();
    const message = await loginPage.getMessageText();
    expect(message).toMatch(/email|Please/);
  });

  test('should have link to register page', async ({ page }) => {
    await loginPage.clickSignUpLink();
    await expect(page).toHaveURL(/register/);
  });

  test('should display Books shop in navbar', async ({ page }) => {
    await expect(page.getByText('Books shop')).toBeVisible();
  });
});
