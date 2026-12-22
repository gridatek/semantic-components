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

test('a value set later that ends in a list is loaded as it is', async ({
  page,
}) => {
  await page.goto('/demos/editor/formats-editor-demo');
  const note = page.getByRole('textbox', { name: 'Note' });
  await expect(note).toBeVisible();
  await page.getByRole('button', { name: 'HTML', exact: true }).click();
  await page.getByRole('button', { name: 'Load' }).click();
  await expect(note.locator('li p')).toHaveText('Pick a format');
  await expect(note.locator(':scope > ul:last-child')).toBeVisible();
  await expect(page.locator('pre')).toHaveText(/<\/ul>"$/);
  await note.locator('li p').click();
  await expect(note).toBeFocused();
  await expect(note.locator(':scope > ul:last-child')).toBeVisible();
  await expect(page.locator('pre')).toHaveText(/<\/ul>"$/);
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
