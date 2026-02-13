import { expect } from '@playwright/test'
import { test } from '@playwright/test'

test.describe('Feed', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/feed')
  })

  test.describe('Structure and content', () => {
    test('displays feed with create post form and posts', async ({ page }) => {
      await expect(page.getByTestId('feed')).toBeVisible()
      await expect(page.getByTestId('create-post-form')).toBeVisible()
      await expect(page.getByTestId('post-1')).toBeVisible()
      await expect(page.getByTestId('post-2')).toBeVisible()
      await expect(page.getByTestId('post-3')).toBeVisible()
    })

    test('displays page heading', async ({ page }) => {
      await expect(page.getByRole('heading', { level: 1 })).toContainText(
        'Feed'
      )
      await expect(page.getByText('Share updates and connect with others')).toBeVisible()
    })

    test('post cards show author, content, and actions', async ({ page }) => {
      const post = page.getByTestId('post-1')
      await expect(post).toContainText('Jordan Lee')
      await expect(post).toContainText(
        'Just shipped a new feature! 🚀 So excited to see how it performs in production.'
      )
      await expect(post.getByTestId('post-1-like')).toBeVisible()
      await expect(post.getByTestId('post-1-comment')).toBeVisible()
      await expect(post.getByRole('button', { name: 'Share post' })).toBeVisible()
      await expect(post.locator('time')).toHaveAttribute('dateTime')
    })

    test('posts with images display images', async ({ page }) => {
      const post1 = page.getByTestId('post-1')
      await expect(post1.locator('img')).toHaveCount(2) // 1 avatar + 1 content image

      const post2 = page.getByTestId('post-2')
      await expect(post2.locator('img')).toHaveCount(3) // 1 avatar + 2 content images
    })

    test('displays infinite scroll placeholder', async ({ page }) => {
      await expect(page.getByTestId('infinite-scroll-sentinel')).toBeVisible()
      await expect(page.getByRole('button', { name: 'Load more' })).toBeVisible()
    })
  })

  test.describe('Create post', () => {
    test('creates new post and prepends to feed', async ({ page }) => {
      await page.getByTestId('create-post-textarea').fill('Hello, world!')
      await page.getByTestId('create-post-submit').click()

      const posts = page.getByTestId(/^post-/)
      await expect(posts.first()).toContainText('Hello, world!')
      await expect(posts.first()).toContainText('Alex Rivera')
    })

    test('Post button is disabled when textarea is empty', async ({ page }) => {
      await expect(page.getByTestId('create-post-submit')).toBeDisabled()
    })

    test('Post button is disabled when textarea has only whitespace', async ({
      page,
    }) => {
      await page.getByTestId('create-post-textarea').fill('   ')
      await expect(page.getByTestId('create-post-submit')).toBeDisabled()
    })

    test('textarea clears after successful post', async ({ page }) => {
      await page.getByTestId('create-post-textarea').fill('Test post content')
      await page.getByTestId('create-post-submit').click()

      await expect(page.getByTestId('create-post-textarea')).toHaveValue('')
    })
  })

  test.describe('Like and unlike', () => {
    test('like button toggles post like state', async ({ page }) => {
      const post1 = page.getByTestId('post-1')
      const likeButton = page.getByTestId('post-1-like')

      await expect(likeButton).toHaveAttribute('aria-label', 'Unlike post')
      await expect(post1).toContainText('1')

      await likeButton.click()
      await expect(likeButton).toHaveAttribute('aria-label', 'Like post')
      await expect(post1).toContainText('Like')

      await likeButton.click()
      await expect(likeButton).toHaveAttribute('aria-label', 'Unlike post')
      await expect(post1).toContainText('1')
    })
  })

  test.describe('Comments', () => {
    test('comment button expands comment section', async ({ page }) => {
      await page.getByTestId('post-1-comment').click()

      await expect(page.getByTestId('add-comment-trigger')).toBeVisible()
      await expect(page.getByText('Congrats! 🎉')).toBeVisible()
    })

    test('add comment to post', async ({ page }) => {
      await page.getByTestId('post-1-comment').click()
      await page.getByTestId('add-comment-trigger').click()
      await page.getByTestId('new-comment-input').fill('Great work!')
      await page
        .getByTestId('new-comment-form')
        .getByRole('button', { name: 'Comment' })
        .click()

      await expect(page.getByText('Great work!')).toBeVisible()
      await expect(
        page.getByTestId('post-1').getByText('Alex Rivera')
      ).toBeVisible()
    })

    test('reply to existing comment', async ({ page }) => {
      await page.getByTestId('post-1-comment').click()

      await page.getByTestId('comment-c1').getByRole('button', { name: 'Reply' }).click()
      await page.getByPlaceholder('Write a reply...').fill('Thanks!')
      await page.getByTestId('reply-submit').click()

      await expect(page.getByText('Thanks!')).toBeVisible()
    })

    test('cancel hides comment input', async ({ page }) => {
      await page.getByTestId('post-1-comment').click()
      await page.getByTestId('add-comment-trigger').click()

      await expect(page.getByTestId('new-comment-input')).toBeVisible()
      await page.getByTestId('new-comment-form').getByRole('button', { name: 'Cancel' }).click()
      await expect(page.getByTestId('add-comment-trigger')).toBeVisible()
    })
  })

  test.describe('Share', () => {
    test('share button copies link to clipboard', async ({
      page,
      context,
    }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write'])
      await page.getByTestId('post-1-share').click()

      const clipboardText = await page.evaluate(() =>
        navigator.clipboard.readText()
      )
      expect(clipboardText).toContain('/post/1')
    })
  })

  test.describe('Load more', () => {
    test('load more button shows loading state', async ({ page }) => {
      const loadMoreBtn = page.getByRole('button', { name: 'Load more' })
      await loadMoreBtn.click()

      await expect(page.getByRole('button', { name: 'Loading...' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Loading...' })).toBeDisabled()
    })

    test('load more re-enables after loading', async ({ page }) => {
      const loadMoreBtn = page.getByRole('button', { name: 'Load more' })
      await loadMoreBtn.click()

      await expect(page.getByRole('button', { name: 'Loading...' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Load more' })).toBeVisible({
        timeout: 3000,
      })
    })
  })

  test.describe('Accessibility', () => {
    test('page has single h1 heading', async ({ page }) => {
      const h1 = page.getByRole('heading', { level: 1 })
      await expect(h1).toHaveCount(1)
      await expect(h1).toContainText('Feed')
    })

    test('create post textarea has aria-label', async ({ page }) => {
      await expect(
        page.getByTestId('create-post-textarea')
      ).toHaveAttribute('aria-label', 'Write a post')
    })

    test('action buttons have aria-labels', async ({ page }) => {
      await expect(page.getByTestId('post-1-like')).toHaveAttribute(
        'aria-label',
        /Like post|Unlike post/
      )
      await expect(page.getByTestId('post-1-comment')).toHaveAttribute(
        'aria-label',
        'Comment on post'
      )
      await expect(page.getByTestId('post-1-share')).toHaveAttribute(
        'aria-label',
        'Share post'
      )
    })

    test('post timestamps have datetime attribute', async ({ page }) => {
      const times = page.getByTestId('post-1').locator('time')
      await expect(times.first()).toHaveAttribute('dateTime', /.+/)
    })

    test('CreatePost icon buttons have aria-labels', async ({ page }) => {
      await expect(page.getByRole('button', { name: 'Add photo' })).toBeVisible()
      await expect(page.getByRole('button', { name: 'Add emoji' })).toBeVisible()
    })
  })

  test.describe('Responsive design', () => {
    test('feed is visible on mobile viewport', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 })

      await expect(page.getByTestId('feed')).toBeVisible()
      await expect(page.getByTestId('create-post-form')).toBeVisible()
      await expect(page.getByTestId('post-1')).toBeVisible()
    })

    test('post content is readable on narrow viewport', async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 568 })

      const post = page.getByTestId('post-1')
      await expect(post.getByText('Just shipped')).toBeVisible()
    })

    test('create post form is usable on tablet', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 })

      await page.getByTestId('create-post-textarea').fill('Tablet test')
      await page.getByTestId('create-post-submit').click()
      await expect(page.getByText('Tablet test')).toBeVisible()
    })

    test('feed constrained to max width on desktop', async ({ page }) => {
      await page.setViewportSize({ width: 1920, height: 1080 })

      const feed = page.getByTestId('feed')
      await expect(feed).toBeVisible()
      const box = await feed.boundingBox()
      expect(box?.width).toBeLessThanOrEqual(576) // max-w-xl = 36rem = 576px
    })
  })

  test.describe('Error handling', () => {
    test('displays error state when error=1 in URL', async ({ page }) => {
      await page.goto('/feed?error=1')

      await expect(page.getByTestId('feed-error')).toBeVisible()
      await expect(page.getByTestId('feed-error')).toHaveAttribute(
        'role',
        'alert'
      )
      await expect(page.getByText('Failed to load feed')).toBeVisible()
      await expect(page.getByText('Something went wrong')).toBeVisible()
      await expect(page.getByTestId('feed')).not.toBeVisible()
    })

    test('dismissing error shows feed and removes error from URL', async ({
      page,
    }) => {
      await page.goto('/feed?error=1')

      await expect(page.getByTestId('feed-error')).toBeVisible()
      await page.getByTestId('feed-error-dismiss').click()

      await expect(page).not.toHaveURL(/error=1/)
      await expect(page.getByTestId('feed-error')).not.toBeVisible()
      await expect(page.getByTestId('feed')).toBeVisible()
    })

    test('error state is announced to screen readers', async ({ page }) => {
      await page.goto('/feed?error=1')

      const alert = page.getByRole('alert')
      await expect(alert).toBeVisible()
      await expect(alert).toContainText('Failed to load feed')
    })
  })
})
