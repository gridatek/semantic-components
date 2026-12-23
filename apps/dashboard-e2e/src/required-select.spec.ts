import { expect, test } from '@playwright/test';

/** A required select beside required inputs, in a form nobody has touched yet. */
test.beforeEach(async ({ page, baseURL }) => {
  await page
    .context()
    .addCookies([
      { name: 'dashboard-locale', value: 'en', url: baseURL ?? '' },
    ]);
  await page.goto('/apps/tickets/create');
});

test('Create ticket: the select is invalid once it has been left, as the input', async ({
  page,
}) => {
  const title = page.getByRole('textbox', { name: 'Ticket Title' });
  const agent = page.getByRole('combobox', { name: 'Assign To' });
  await expect(agent).toHaveAttribute('aria-required', 'true');
  for (const control of [title, agent])
    await expect(control).not.toHaveAttribute('aria-invalid');

  for (const control of [title, agent]) {
    await control.focus();
    await expect(control).toBeFocused();
    await expect(control).not.toHaveAttribute('aria-invalid');
    await control.blur();
    await expect(control).toHaveAttribute('aria-invalid', 'true');
  }

  await agent.click();
  await page.getByRole('option', { name: 'Steve' }).click();
  await expect(agent).toHaveText('Steve');
  await expect(agent).not.toHaveAttribute('aria-invalid');
});
