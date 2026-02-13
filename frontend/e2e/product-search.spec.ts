import { expect } from '@playwright/test'
import { test } from '@playwright/test'

test.describe('Product search', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/products')
  })

  test('displays product search page and filters', async ({ page }) => {
    await expect(page.getByTestId('product-search-page')).toBeVisible()
    await expect(page.getByTestId('search-filters')).toBeVisible()
    await expect(page.getByTestId('search-input')).toBeVisible()
    await expect(page.getByTestId('search-button')).toBeVisible()
    await expect(page.getByTestId('category-filter')).toBeVisible()
    await expect(page.getByTestId('price-min')).toBeVisible()
    await expect(page.getByTestId('price-max')).toBeVisible()
    await expect(page.getByTestId('sort-select')).toBeVisible()
  })

  test('search input filters products', async ({ page }) => {
    await page.getByTestId('search-input').fill('earbuds')
    await page.getByTestId('search-button').click()

    await expect(page.getByTestId('results-summary')).toContainText('earbuds')
    await expect(page.getByTestId('product-grid')).toBeVisible()
    await expect(page.getByText('Wireless Bluetooth Earbuds Pro')).toBeVisible()
  })

  test('search from navbar navigates to products with query', async ({ page }) => {
    await page.goto('/')
    await page.getByPlaceholder('Search products...').first().fill('laptop')
    await page.getByRole('button', { name: 'Search' }).first().click()

    await expect(page).toHaveURL(/\/products\?q=laptop/)
    await expect(page.getByTestId('results-summary')).toContainText('laptop')
    await expect(page.getByText('Aluminum Laptop Stand')).toBeVisible()
  })

  test('filter by category', async ({ page }) => {
    await page.getByTestId('category-filter').selectOption('electronics')

    await expect(page).toHaveURL(/category=electronics/)
    await expect(page.getByTestId('product-grid')).toBeVisible()
    const productCards = page.getByTestId('product-grid').locator('article')
    await expect(productCards).toHaveCount(3)
    await expect(page.getByText('Wireless Bluetooth Earbuds Pro')).toBeVisible()
    await expect(page.getByText('Aluminum Laptop Stand')).toBeVisible()
  })

  test('filter by price range', async ({ page }) => {
    await page.getByTestId('price-min').fill('50')
    await page.getByTestId('price-max').fill('100')
    await page.getByTestId('apply-filters').click()

    await expect(page).toHaveURL(/minPrice=50/)
    await expect(page).toHaveURL(/maxPrice=100/)
    await expect(page.getByTestId('product-grid')).toBeVisible()
    const products = page.getByTestId('product-grid').locator('article')
    await expect(products.first()).toBeVisible()
  })

  test('sort by price low to high', async ({ page }) => {
    await page.getByTestId('sort-select').selectOption('price-asc')

    await expect(page).toHaveURL(/sort=price-asc/)
    const firstPrice = page.getByTestId('product-grid').locator('article').first().getByText(/\$[\d,.]+/)
    await expect(firstPrice).toContainText('$34.99')
  })

  test('sort by price high to low', async ({ page }) => {
    await page.getByTestId('sort-select').selectOption('price-desc')

    await expect(page).toHaveURL(/sort=price-desc/)
    const firstPrice = page.getByTestId('product-grid').locator('article').first().getByText(/\$[\d,.]+/)
    await expect(firstPrice).toContainText('$199.99')
  })

  test('sort by name A-Z', async ({ page }) => {
    await page.getByTestId('sort-select').selectOption('name')

    await expect(page).toHaveURL(/sort=name/)
    const firstTitle = page.getByTestId('product-grid').locator('article').first().locator('h2')
    await expect(firstTitle).toContainText('Aluminum Laptop Stand')
  })

  test('pagination shows and works', async ({ page }) => {
    await expect(page.getByTestId('pagination')).toBeVisible()
    await expect(page.getByTestId('pagination-info')).toContainText('Page 1 of 2')

    await page.getByTestId('pagination-next').click()
    await expect(page).toHaveURL(/page=2/)
    await expect(page.getByTestId('pagination-info')).toContainText('Page 2 of 2')

    await page.getByTestId('pagination-prev').click()
    await expect(page).toHaveURL(/\/(products)?(\?|$)/)
  })

  test('pagination prev disabled on first page', async ({ page }) => {
    await expect(page.getByTestId('pagination-prev')).toBeDisabled()
  })

  test('empty results when no products match', async ({ page }) => {
    await page.getByTestId('search-input').fill('xyznonexistent123')
    await page.getByTestId('search-button').click()

    await expect(page.getByTestId('empty-results')).toBeVisible()
    await expect(page.getByText('No products match your filters')).toBeVisible()
    await expect(page.getByTestId('product-grid')).not.toBeVisible()
  })

  test('empty results with price range too narrow', async ({ page }) => {
    await page.getByTestId('price-min').fill('500')
    await page.getByTestId('price-max').fill('600')
    await page.getByTestId('apply-filters').click()

    await expect(page.getByTestId('empty-results')).toBeVisible()
  })

  test('error state displays and can be dismissed', async ({ page }) => {
    await page.goto('/products?error=1')

    await expect(page.getByTestId('search-error')).toBeVisible()
    await expect(page.getByText('Something went wrong')).toBeVisible()

    await page.getByTestId('dismiss-error').click()
    await expect(page).not.toHaveURL(/error=1/)
    await expect(page.getByTestId('search-error')).not.toBeVisible()
  })
})
