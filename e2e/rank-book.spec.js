import { expect, test } from '@playwright/test';

const title = "Harry Potter and the Sorcerer's Stone";

// Signs up a new reader, skips the welcome guide, and finds the book in New post.
// Selecting "I loved it" and confirming ranks the reader's first book immediately.
// Checks the ranking confirmation and that My Books shows a score of 10.0 after reload.
test('a new reader can rank a book and find it in My Books', async ({ page }) => {
  await page.route(/^https:\/\/openlibrary\.org\/search\.json\?/, (route) =>
    route.fulfill({
      headers: { 'access-control-allow-origin': '*' },
      json: {
        docs: [{
          key: '/works/OL82563W',
          title,
          author_name: ['J. K. Rowling'],
          first_publish_year: 1997,
        }],
      },
    })
  );

  await page.goto('/signup');
  await page.getByPlaceholder('Username').fill('e2e-reader');
  await page.getByPlaceholder('Password (8+ characters)').fill('test-password');
  await page.getByPlaceholder('Email').fill('e2e-reader@example.com');
  await page.getByRole('button', { name: 'Sign Up' }).click();
  await page.getByRole('button', { name: 'Skip', exact: true }).click();

  await page.getByRole('link', { name: 'New post' }).click();
  await expect(page.getByRole('heading', { name: 'Create a post' })).toBeVisible();
  const search = page.getByRole('combobox', { name: 'Search for a book' });
  await search.fill(title);
  await page.getByRole('option', { name: title }).click();
  await page.getByText('I loved it', { exact: true }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();

  await expect(page.getByRole('heading', { name: `Ranked ${title}` })).toBeVisible();
  await page.getByRole('link', { name: 'See my books' }).click();
  await expect(page).toHaveURL('/me/books');
  await page.reload();
  await expect(page.getByRole('link', { name: title })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: title }))
    .toContainText('Score 10.0');
});
