import { expect, test } from '../../test';

test('Chat: the reply is Markdown: a list, code and bold as elements', async ({
  page,
}) => {
  await page.goto('/demos/ai-elements/chat-usage-demo');
  await page.getByRole('button', { name: 'Send' }).click();
  const conversation = page.getByLabel('Conversation');
  await expect(conversation.getByRole('listitem')).toHaveCount(2, {
    timeout: 15_000,
  });
  await expect(conversation.getByRole('listitem').first()).toHaveText(
    'Added components/mode-toggle.tsx with a Light and Dark option.',
  );
  await expect(conversation.locator('p strong')).toHaveText('Changes');
  await expect(
    conversation.locator('[data-slot="code-block-content"]').last(),
  ).toHaveText('const { setTheme } = useTheme()');
});

test('Message: the reply is Markdown, its code in a Code Block', async ({
  page,
}) => {
  await page.goto('/demos/ai-elements/message-pattern-usage-demo');
  const reply = page.locator('div.typeset');
  await expect(reply.getByRole('paragraph')).toHaveCount(2);
  await expect(reply.locator('p code')).toHaveText([
    'site-header.ts',
    'scDialogTrigger',
  ]);
  await expect(reply.locator('[data-slot="code-block-content"]')).toHaveText(
    'ng add @semantic-components/ui',
  );
});
