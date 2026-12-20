import { expect, test } from '../../test';

test('loading a list keeps the original document and form state', async ({
  page,
}) => {
  await page.goto('/demos/editor/prefilled-editor-demo');
  const article = page.getByRole('textbox', { name: 'Article' });
  await expect(article.getByRole('list')).toBeVisible();
  await article.getByRole('listitem').last().click();
  await expect(article).toBeFocused();
  await expect.soft(page.getByText('Unsaved changes')).toHaveCount(0);
  await expect(article.locator(':scope > ul:last-child')).toBeVisible();
  await page.keyboard.type('!');
  await expect(page.getByText('Unsaved changes')).toBeVisible();
  await expect(article.locator(':scope > ul + p:last-child')).toBeVisible();
});

test('an editor can omit the trailing paragraph after edits', async ({
  page,
}) => {
  await page.goto('/demos/editor/no-count-editor-demo');
  const notes = page.getByRole('textbox', { name: 'Notes' });
  await notes.fill('First note');
  await page.getByRole('button', { name: 'Bullet list' }).click();
  await expect(notes.getByRole('listitem')).toHaveText('First note');
  await expect(notes.locator(':scope > ul:last-child')).toBeVisible();
});
