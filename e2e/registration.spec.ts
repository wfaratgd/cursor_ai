import { expect } from '@playwright/test'
import { test } from '@playwright/test'

test.describe('Multi-step registration form', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/register')
  })

  test('displays step 1 with all account fields', async ({ page }) => {
    await expect(page.getByTestId('registration-form')).toBeVisible()
    await expect(page.getByTestId('step-1')).toBeVisible()
    await expect(page.getByLabel('Email address')).toBeVisible()
    await expect(page.getByLabel('Password', { exact: true })).toBeVisible()
    await expect(page.getByLabel('Confirm password', { exact: true })).toBeVisible()
    await expect(page.getByTestId('btn-next')).toBeVisible()
  })

  test('validates required fields on step 1', async ({ page }) => {
    await page.getByTestId('btn-next').click()

    await expect(page.getByTestId('error-email')).toContainText('Email is required')
    await expect(page.getByTestId('error-password')).toContainText('Password is required')
    await expect(page.getByTestId('error-confirmPassword')).toContainText('Please confirm')
    await expect(page.getByTestId('step-1')).toBeVisible()
  })

  test('validates email format', async ({ page }) => {
    await page.getByTestId('field-email').fill('invalid')
    await page.getByTestId('field-password').fill('password123')
    await page.getByTestId('field-confirmPassword').fill('password123')
    await page.getByTestId('btn-next').click()

    await expect(page.getByTestId('error-email')).toContainText('valid email')
    await expect(page.getByTestId('step-1')).toBeVisible()
  })

  test('validates password length', async ({ page }) => {
    await page.getByTestId('field-email').fill('user@example.com')
    await page.getByTestId('field-password').fill('short')
    await page.getByTestId('field-confirmPassword').fill('short')
    await page.getByTestId('btn-next').click()

    await expect(page.getByTestId('error-password')).toContainText('at least 8')
    await expect(page.getByTestId('step-1')).toBeVisible()
  })

  test('validates password match', async ({ page }) => {
    await page.getByTestId('field-email').fill('user@example.com')
    await page.getByTestId('field-password').fill('password123')
    await page.getByTestId('field-confirmPassword').fill('different123')
    await page.getByTestId('btn-next').click()

    await expect(page.getByTestId('error-confirmPassword')).toContainText('do not match')
    await expect(page.getByTestId('step-1')).toBeVisible()
  })

  test('navigates to step 2 when step 1 is valid', async ({ page }) => {
    await page.getByTestId('field-email').fill('user@example.com')
    await page.getByTestId('field-password').fill('password123')
    await page.getByTestId('field-confirmPassword').fill('password123')
    await page.getByTestId('btn-next').click()

    await expect(page.getByTestId('step-2')).toBeVisible()
    await expect(page.getByTestId('field-firstName')).toBeVisible()
    await expect(page.getByTestId('field-lastName')).toBeVisible()
    await expect(page.getByTestId('field-phone')).toBeVisible()
    await expect(page.getByTestId('btn-back')).toBeVisible()
  })

  test('validates required fields on step 2', async ({ page }) => {
    await page.getByTestId('field-email').fill('user@example.com')
    await page.getByTestId('field-password').fill('password123')
    await page.getByTestId('field-confirmPassword').fill('password123')
    await page.getByTestId('btn-next').click()

    await page.getByTestId('btn-next').click()

    await expect(page.getByTestId('error-firstName')).toContainText('First name is required')
    await expect(page.getByTestId('error-lastName')).toContainText('Last name is required')
    await expect(page.getByTestId('step-2')).toBeVisible()
  })

  test('back button returns to previous step', async ({ page }) => {
    await page.getByTestId('field-email').fill('user@example.com')
    await page.getByTestId('field-password').fill('password123')
    await page.getByTestId('field-confirmPassword').fill('password123')
    await page.getByTestId('btn-next').click()

    await expect(page.getByTestId('step-2')).toBeVisible()
    await page.getByTestId('btn-back').click()

    await expect(page.getByTestId('step-1')).toBeVisible()
    await expect(page.getByTestId('field-email')).toHaveValue('user@example.com')
  })

  test('navigates to step 3 review', async ({ page }) => {
    await page.getByTestId('field-email').fill('user@example.com')
    await page.getByTestId('field-password').fill('password123')
    await page.getByTestId('field-confirmPassword').fill('password123')
    await page.getByTestId('btn-next').click()

    await page.getByTestId('field-firstName').fill('Jane')
    await page.getByTestId('field-lastName').fill('Doe')
    await page.getByTestId('btn-next').click()

    await expect(page.getByTestId('step-3')).toBeVisible()
    await expect(page.getByText('user@example.com')).toBeVisible()
    await expect(page.getByText('Jane Doe')).toBeVisible()
    await expect(page.getByTestId('btn-submit')).toBeVisible()
  })

  test('submits successfully and shows success state', async ({ page }) => {
    await page.getByTestId('field-email').fill('user@example.com')
    await page.getByTestId('field-password').fill('password123')
    await page.getByTestId('field-confirmPassword').fill('password123')
    await page.getByTestId('btn-next').click()

    await page.getByTestId('field-firstName').fill('Jane')
    await page.getByTestId('field-lastName').fill('Doe')
    await page.getByTestId('btn-next').click()

    await page.getByTestId('btn-submit').click({ force: true })
    await expect(page.getByTestId('registration-success')).toBeVisible({ timeout: 5000 })
    await expect(page.getByText('Registration complete!')).toBeVisible()
    await expect(page.getByText('Welcome, Jane!')).toBeVisible()
  })

  test('shows submit error when registration fails', async ({ page }) => {
    await page.goto('/register?simulateError=1')

    await page.getByTestId('field-email').fill('user@example.com')
    await page.getByTestId('field-password').fill('password123')
    await page.getByTestId('field-confirmPassword').fill('password123')
    await page.getByTestId('btn-next').click()

    await page.getByTestId('field-firstName').fill('Jane')
    await page.getByTestId('field-lastName').fill('Doe')
    await page.getByTestId('btn-next').click()

    await page.getByTestId('btn-submit').click({ force: true })
    await expect(page.getByTestId('submit-error')).toBeVisible({ timeout: 5000 })
    await expect(page.getByText('Registration failed')).toBeVisible()
    await expect(page.getByTestId('step-3')).toBeVisible()
  })

  test('accessibility: form fields have associated labels', async ({ page }) => {
    await expect(page.getByLabel('Email address')).toBeVisible()
    await expect(page.getByLabel('Password', { exact: true })).toBeVisible()
    await expect(page.getByLabel('Confirm password', { exact: true })).toBeVisible()

    const emailInput = page.getByTestId('field-email')
    await expect(emailInput).toHaveAttribute('id', 'email')
    await expect(page.locator('label[for="email"]')).toBeVisible()
  })

  test('accessibility: invalid fields have aria-invalid', async ({ page }) => {
    await page.getByTestId('btn-next').click()

    await expect(page.getByTestId('field-email')).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByTestId('field-password')).toHaveAttribute('aria-invalid', 'true')
    await expect(page.getByTestId('field-confirmPassword')).toHaveAttribute('aria-invalid', 'true')
  })

  test('accessibility: error messages have role="alert" for announcements', async ({ page }) => {
    await page.getByTestId('btn-next').click()

    const errorElements = page.getByRole('alert')
    await expect(errorElements.first()).toBeVisible()
    await expect(page.getByTestId('error-email')).toHaveAttribute('role', 'alert')
  })

  test('accessibility: error messages are linked via aria-describedby', async ({ page }) => {
    await page.getByTestId('btn-next').click()

    const emailInput = page.getByTestId('field-email')
    await expect(emailInput).toHaveAttribute('aria-describedby', 'email-error')
    await expect(page.locator('#email-error')).toBeVisible()
  })
})
