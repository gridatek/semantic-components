import { Extension, type Extensions } from '@tiptap/core';
import { TaskItem, TaskList } from '@tiptap/extension-list';
import { skipTrailingNodeMeta } from '@tiptap/extensions';
import StarterKit from '@tiptap/starter-kit';
import type { ScEditorFeature } from './editor-features';

// StarterKit otherwise adds a paragraph even on a selection or focus
// transaction. Leave the supplied document alone until it is edited.
const trailingNodeOnEdit = Extension.create({
  name: 'trailingNodeOnEdit',
  dispatchTransaction({ transaction, next }) {
    if (!transaction.docChanged)
      transaction.setMeta(skipTrailingNodeMeta, true);
    next(transaction);
  },
});

/**
 * The extensions that make the editor's document: what it can hold and how
 * it is written as HTML — the core, and what its features add. `scEditor`
 * adds its behaviour to them (placeholder, counts); `scEditorView` displays
 * documents with them. Use them, with the same features, to read or write the
 * editor's HTML elsewhere (Tiptap's `generateHTML`, `generateJSON`).
 */
export function editorContentExtensions(
  features: readonly ScEditorFeature[] = [],
): Extensions {
  const trailingNode = !features.some(
    (feature) => feature.name === 'withoutTrailingNode',
  );
  return [
    StarterKit.configure({
      trailingNode: trailingNode ? {} : false,
      link: {
        openOnClick: false,
        HTMLAttributes: {
          target: '_blank',
          rel: 'noopener noreferrer',
        },
      },
    }),
    ...(trailingNode ? [trailingNodeOnEdit] : []),
    TaskList,
    TaskItem.configure({
      nested: true,
      // The checkbox is named by its task's own text: its first paragraph,
      // not its sub-tasks' (a nested list follows it in the item).
      a11y: { checkboxLabel: (node) => node.firstChild?.textContent ?? '' },
    }),
    ...features.flatMap((feature) => feature.content ?? []),
  ];
}
