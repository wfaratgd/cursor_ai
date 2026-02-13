import { expect } from '@playwright/test'
import { test } from '@playwright/test'

test.describe('Kanban Board', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/kanban')
  })

  test.describe('Structure and content', () => {
    test('displays kanban board with three columns', async ({ page }) => {
      await expect(page.getByTestId('kanban-board')).toBeVisible()
      await expect(page.getByTestId('kanban-column-todo')).toBeVisible()
      await expect(page.getByTestId('kanban-column-in-progress')).toBeVisible()
      await expect(page.getByTestId('kanban-column-done')).toBeVisible()
    })

    test('displays column headers with task counts', async ({ page }) => {
      await expect(page.getByRole('heading', { name: 'Todo' })).toBeVisible()
      await expect(page.getByRole('heading', { name: 'In Progress' })).toBeVisible()
      await expect(page.getByRole('heading', { name: 'Done' })).toBeVisible()

      const todoColumn = page.getByTestId('kanban-column-todo')
      await expect(todoColumn).toContainText('2') // 2 tasks in Todo
      await expect(page.getByTestId('kanban-column-in-progress')).toContainText('2')
      await expect(page.getByTestId('kanban-column-done')).toContainText('2')
    })

    test('displays task cards with title, priority, assignees, and due date', async ({
      page,
    }) => {
      await expect(page.getByTestId('kanban-card-1')).toBeVisible()
      await expect(page.getByText('Implement auth flow')).toBeVisible()
      await expect(page.getByText('high', { exact: true }).first()).toBeVisible()

      const card = page.getByTestId('kanban-card-1')
      await expect(card).toContainText('Implement auth flow')
      await expect(card).toContainText('Add login and registration endpoints')
      await expect(card.locator('time')).toHaveAttribute('dateTime')
    })

    test('page has proper heading hierarchy', async ({ page }) => {
      await expect(page.getByRole('heading', { level: 1 })).toContainText(
        'Kanban Board'
      )
      const h2s = page.getByRole('heading', { level: 2 })
      await expect(h2s).toHaveCount(3)
    })
  })

  test.describe('Drag and drop', () => {
    test('cards are draggable', async ({ page }) => {
      const card = page.getByTestId('kanban-card-1')
      await expect(card).toHaveAttribute('draggable', 'true')
      await expect(card).toHaveAttribute('data-draggable')
    })

    test('columns are drop zones', async ({ page }) => {
      await expect(page.getByTestId('kanban-column-todo')).toHaveAttribute(
        'data-drop-zone'
      )
      await expect(page.getByTestId('kanban-column-in-progress')).toHaveAttribute(
        'data-drop-zone'
      )
      await expect(page.getByTestId('kanban-column-done')).toHaveAttribute(
        'data-drop-zone'
      )
    })

    test('dragging card from Todo to In Progress moves the task', async ({
      page,
    }) => {
      const card = page.getByTestId('kanban-card-1')
      const inProgressColumn = page.getByTestId('kanban-column-in-progress')

      await card.dragTo(inProgressColumn)

      await expect(inProgressColumn.getByTestId('kanban-card-1')).toBeVisible()
      await expect(
        page.getByTestId('kanban-column-todo').getByTestId('kanban-card-1')
      ).not.toBeVisible()

      await expect(page.getByTestId('kanban-column-todo')).toContainText('1')
      await expect(page.getByTestId('kanban-column-in-progress')).toContainText(
        '3'
      )
    })

    test('dragging card to Done column updates counts', async ({ page }) => {
      const card = page.getByTestId('kanban-card-2')
      const doneColumn = page.getByTestId('kanban-column-done')

      await card.dragTo(doneColumn)

      await expect(doneColumn.getByTestId('kanban-card-2')).toBeVisible()
      await expect(page.getByTestId('kanban-column-done')).toContainText('3')
      await expect(page.getByTestId('kanban-column-todo')).toContainText('1')
    })

    test('dragging within same column keeps task in place', async ({ page }) => {
      const todoColumn = page.getByTestId('kanban-column-todo')
      const card1 = page.getByTestId('kanban-card-1')
      const card2 = page.getByTestId('kanban-card-2')

      await card1.dragTo(card2)

      await expect(todoColumn.getByTestId('kanban-card-1')).toBeVisible()
      await expect(todoColumn.getByTestId('kanban-card-2')).toBeVisible()
    })

    test('empty column shows zero count after moving all tasks', async ({
      page,
    }) => {
      const todoColumn = page.getByTestId('kanban-column-todo')
      const inProgressColumn = page.getByTestId('kanban-column-in-progress')

      await page.getByTestId('kanban-card-1').dragTo(inProgressColumn)
      await page.getByTestId('kanban-card-2').dragTo(inProgressColumn)

      await expect(todoColumn).toContainText('0')
      await expect(inProgressColumn.getByTestId('kanban-card-1')).toBeVisible()
      await expect(inProgressColumn.getByTestId('kanban-card-2')).toBeVisible()
    })
  })

  test.describe('Accessibility', () => {
    test('board has aria-label for region', async ({ page }) => {
      const board = page.getByTestId('kanban-board')
      await expect(board).toHaveAttribute(
        'aria-label',
        'Kanban board with Todo, In Progress, and Done columns'
      )
      await expect(board).toHaveAttribute('role', 'region')
    })

    test('columns have aria-labels with task count', async ({ page }) => {
      const todoColumn = page.getByTestId('kanban-column-todo')
      await expect(todoColumn).toHaveAttribute(
        'aria-label',
        /Todo column.*2 tasks/
      )
    })

    test('task cards have aria-label with title and priority', async ({
      page,
    }) => {
      const card = page.getByTestId('kanban-card-1')
      await expect(card).toHaveAttribute(
        'aria-label',
        'Implement auth flow, high priority, draggable'
      )
    })

    test('heading hierarchy is correct', async ({ page }) => {
      const h1 = page.getByRole('heading', { level: 1 })
      await expect(h1).toHaveCount(1)
      await expect(h1).toBeVisible()

      const h2s = page.getByRole('heading', { level: 2 })
      await expect(h2s.first()).toBeVisible()
    })

    test('due date has datetime attribute', async ({ page }) => {
      const times = page.getByTestId('kanban-card-1').locator('time')
      await expect(times.first()).toHaveAttribute('dateTime', /.+/)
    })
  })

  test.describe('Responsive design', () => {
    test('board and columns are visible on mobile viewport', async ({
      page,
    }) => {
      await page.setViewportSize({ width: 375, height: 667 })

      const board = page.getByTestId('kanban-board')
      await expect(board).toBeVisible()
      await expect(board).toHaveCSS('overflow-x', 'auto')

      await expect(page.getByTestId('kanban-column-todo')).toBeVisible()
      await expect(page.getByTestId('kanban-column-in-progress')).toBeVisible()
    })

    test('columns maintain min width on narrow viewport', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 568 })

      const todoColumn = page.getByTestId('kanban-column-todo')
      const box = await todoColumn.boundingBox()
      expect(box?.width).toBeGreaterThanOrEqual(260)
    })

    test('task cards remain readable at tablet width', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 })

      const card = page.getByTestId('kanban-card-1')
      await expect(card).toBeVisible()
      await expect(card.getByText('Implement auth flow')).toBeVisible()
    })

    test('all three columns visible on desktop', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 720 })

      const board = page.getByTestId('kanban-board')
      const columns = board.locator('[data-testid^="kanban-column-"]')
      await expect(columns).toHaveCount(3)

      await expect(page.getByTestId('kanban-column-todo')).toBeVisible()
      await expect(page.getByTestId('kanban-column-in-progress')).toBeVisible()
      await expect(page.getByTestId('kanban-column-done')).toBeVisible()
    })
  })

  test.describe('Error handling', () => {
    test('displays error state when error=1 in URL', async ({ page }) => {
      await page.goto('/kanban?error=1')

      await expect(page.getByTestId('kanban-error')).toBeVisible()
      await expect(page.getByTestId('kanban-error')).toHaveAttribute(
        'role',
        'alert'
      )
      await expect(page.getByText('Failed to load board')).toBeVisible()
      await expect(page.getByText('Something went wrong')).toBeVisible()

      await expect(page.getByTestId('kanban-board')).not.toBeVisible()
    })

    test('dismissing error shows board and removes error from URL', async ({
      page,
    }) => {
      await page.goto('/kanban?error=1')

      await expect(page.getByTestId('kanban-error')).toBeVisible()
      await page.getByTestId('kanban-error-dismiss').click()

      await expect(page).not.toHaveURL(/error=1/)
      await expect(page.getByTestId('kanban-error')).not.toBeVisible()
      await expect(page.getByTestId('kanban-board')).toBeVisible()
    })

    test('error state is announced to screen readers', async ({ page }) => {
      await page.goto('/kanban?error=1')

      const alert = page.getByRole('alert')
      await expect(alert).toBeVisible()
      await expect(alert).toContainText('Failed to load board')
    })
  })
})
