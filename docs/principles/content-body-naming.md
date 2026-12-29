# Provider, Content and Body: naming the parts around a component

The rule (the user, 2026-11-13), and the parts that follow it: all of them.

## The rule

```
XProvider          the parent of X: holds the state, unstyled (display: contents)
└─ X               the component itself
   └─ XContent     the whole content of X: an ng-template, or X's direct child
      ├─ XHeader   a section
      ├─ XBody     a section
      └─ XFooter   a section

X
├─ (a control, an icon, an avatar…)
└─ XContentWrapper  some of X's children grouped beside another part
```

- **XProvider**, not XContainer: the parent holds the state and gives it to the parts inside (open or not, the side, the ids that tie a trigger to its popup), and is ignored by the content's CSS (`display: contents`). "Container" suggests a styled box. A **Container** is a real box (`ScTableContainer`: the scroll box).
- **XContent** is everything inside X, in one of two forms (for now):
  - an `ng-template`, when the content is rendered later (a menu once it opens, a panel once it expands);
  - X's direct child, an element holding the whole content.
- **Header, Body, Footer** are the sections inside the content. The main section is **Body**, never Content.
- A nested part names its content after itself: a panel's template is `XPanelContent`, not `XContent`.
- **XContentWrapper** (the user, 2026-11-14) groups some of X's children — not all of them — beside another part: a field's title and description beside its checkbox. It has no meaning of its own (no role), only layout. Other libraries name this element the same two ways: Content (shadcn's `FieldContent`, Chakra's `CheckboxCard.Content`) and Wrapper (Mantine's `labelWrapper`: "contains label, description and error"; Nuxt UI's `wrapper` slot); Headless UI and Base UI have none. `ContentWrapper` keeps shadcn's word and says it is a wrapper, not the whole content.

## Body or ContentWrapper?

Both sit beside another part (an icon, an avatar, actions). A **Body** is the component's main section: what it says. A **ContentWrapper** holds sections itself, or other parts, and only lays them out. An item's title and description are its Body; a message's header, bubbles and footer, grouped beside the avatar, are in a ContentWrapper.

## The parts

| Part                                                                                                                                                                                                                              | Form                                                                                                |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Providers: `ScAlertDialogProvider`, `ScDialogProvider`, `ScDrawerProvider`, `ScMenuProvider`, `ScNativeDialogProvider`, `ScPopoverProvider`, `ScPreviewCardProvider`, `ScSheetProvider`, `ScSidebarProvider`, `ScTooltipProvider` | State, `display: contents`                                                                          |
| Containers: `ScTableContainer`, `ScNativeSelectContainer`                                                                                                                                                                         | Styled boxes, not parents to ignore                                                                 |
| `ScMenuContent`, `ScMarqueeContent`                                                                                                                                                                                               | `ng-template` holding the whole content                                                             |
| `ScNavigationMenuContent`, `ScMessageScrollerContent`                                                                                                                                                                             | Direct child holding the whole content                                                              |
| `ScAccordionPanelContent`, `ScTabsPanelContent`, `ScTraceCollapsiblePanelContent`, `ScScrollAreaViewportContent`                                                                                                                  | A nested part's content, named after that part                                                      |
| `ScCardBody`, `ScNativeDialogBody`, `ScSidebarBody`, `ScEmptyBody`                                                                                                                                                                | The section between a header and a footer                                                           |
| `ScSidebarGroupBody`                                                                                                                                                                                                              | The group's menu, under its label                                                                   |
| `ScItemBody`, `ScAttachmentBody`, `ScMarkerBody`, `ScBubbleBody`                                                                                                                                                                  | The main section beside a media, an icon, actions or reactions                                      |
| `ScMessageContentWrapper`                                                                                                                                                                                                         | A message's header, bubbles and footer, beside its avatar                                           |
| `ScFieldContentWrapper`                                                                                                                                                                                                           | Some children grouped beside a control                                                              |
| `ScComboboxListTemplate`                                                                                                                                                                                                          | An `ng-template` marking the list round a search inside the popup: named for what it is, a template |
| `ScTableBody`                                                                                                                                                                                                                     | HTML's own name (`tbody`)                                                                           |

Native Dialog shows the whole shape: `scNativeDialogProvider` → `dialog[scNativeDialog]` → `ng-template[scNativeDialogPortal]` → Header / Body / Footer.

## Renaming a part

- The class, the selector, the file name (`card-body.ts`), its `data-slot`, its export in `index.ts`.
- Templates in the apps, the README, the API reference on the docs page, [why-semantic-components.md](../why-semantic-components.md); then `node scripts/sync-demo-code.mjs`.
- The style key, when the part has one (a `content` key becomes `body`), in the eight styles and the custom one (`node scripts/sync-custom-style.mjs`).
- No alias for the old name (pre-release).
