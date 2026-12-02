import { expect, test } from '@playwright/test';

const harryPotter = "Harry Potter and the Sorcerer's Stone";
const hobbit = 'The Hobbit';
const books = [
  {
    key: '/works/OL82563W',
    title: harryPotter,
    author_name: ['J. K. Rowling'],
    first_publish_year: 1997,
  },
  {
    key: '/works/OL27482W',
    title: hobbit,
    author_name: ['J. R. R. Tolkien'],
    first_publish_year: 1937,
  },
];

// Mock the external search. Signup and ranking use Bookworm's real API and SQLite.
test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\/openlibrary\.org\/search\.json\?/, (route) => {
    const query = new URL(route.request().url()).searchParams.get('q');
    return route.fulfill({
      headers: { 'access-control-allow-origin': '*' },
      json: { docs: books.filter((book) => book.title === query) },
    });
  });
});

async function signUp(page, username) {
  await page.goto('/signup');
  await page.getByPlaceholder('Username').fill(username);
  await page.getByPlaceholder('Password (8+ characters)').fill('test-password');
  await page.getByPlaceholder('Email').fill(`${username}@example.com`);
  await page.getByRole('button', { name: 'Sign Up' }).click();
  await page.getByRole('button', { name: 'Skip', exact: true }).click();
}

async function postLovedBook(page, title) {
  await page.getByRole('link', { name: 'New post' }).click();
  await expect(page.getByRole('heading', { name: 'Create a post' })).toBeVisible();
  const search = page.getByRole('combobox', { name: 'Search for a book' });
  await search.fill(title);
  await page.getByRole('option', { name: title }).click();
  await page.getByText('I loved it', { exact: true }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
}

// Checks that a first book is ranked immediately and scores 10.0 after reloading My Books.
test('a new reader can rank a book and find it in My Books', async ({ page }) => {
  await signUp(page, 'e2e-first-book');
  await postLovedBook(page, harryPotter);
  await expect(page.getByRole('heading', { name: `Ranked ${harryPotter}` })).toBeVisible();
  await page.getByRole('link', { name: 'See my books' }).click();
  await expect(page).toHaveURL('/me/books');
  await page.reload();
  await expect(page.getByRole('link', { name: harryPotter })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: harryPotter }))
    .toContainText('Score 10.0');
});

// Posts two books with the same sentiment and checks that choosing a favorite
// puts it first and recalculates both scores in My Books.
test('a head-to-head choice updates the ranked list and scores', async ({ page }) => {
  await signUp(page, 'e2e-comparison');
  await postLovedBook(page, harryPotter);
  await expect(page.getByRole('heading', { name: `Ranked ${harryPotter}` })).toBeVisible();

  await postLovedBook(page, hobbit);
  await expect(page.getByText('Which do you like more?')).toBeVisible();
  await expect(page.getByRole('button', { name: harryPotter })).toBeVisible();
  await page.getByRole('button', { name: hobbit }).click();
  await expect(page.getByRole('heading', { name: `Ranked ${hobbit}` })).toBeVisible();
  await page.getByRole('link', { name: 'See my books' }).click();

  const rows = page.getByRole('listitem');
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0)).toContainText(hobbit);
  await expect(rows.nth(0)).toContainText('Score 10.0');
  await expect(rows.nth(1)).toContainText(harryPotter);
  await expect(rows.nth(1)).toContainText('Score 5.0');
});
