# Toast Components

A succinct message that is displayed temporarily. shadcn's Toast (Base UI's) in the look of the app's style (the `toast` key): only its corners change between styles.

## Architecture

You show toasts from code (`ScToaster.add(config)`) and write how a toast looks once, in your app: an `<ng-template scToastTemplate let-toast>` whose root is a `scToast` (its type's colours, its place in the stack, swipe to dismiss), with the parts inside. The toaster renders it for each toast, in a stack it creates.

```
ScToaster.add({ title, description, type, action })
    └── ScToastStack (created by the toaster; one polite live region, an alert for the urgent ones; a column per position)
          └── your scToastTemplate, for each toast
                └── ScToast → ScToastIcon, ScToastTitle, ScToastDescription, ScToastAction, ScToastClose
```

## Parts

| Part                 | Selector                       | Does                                                                                                                                              |
| -------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ScToastTemplate`    | `ng-template[scToastTemplate]` | How a toast looks — once, in your app; `let-toast` is the toast's data; `label` names the toasts' region                                          |
| `ScToastIcon`        | `[scToastIcon]`                | Your icon, in its type's colour; a spinner turns while `loading`                                                                                  |
| `ScToastTitle`       | `[scToastTitle]`               | The title                                                                                                                                         |
| `ScToastDescription` | `[scToastDescription]`         | The description, muted (or the type's colour)                                                                                                     |
| `ScToastAction`      | `button[scToastAction]`        | Runs the toast's `action`, then closes it: the style's button, `variant` / `size` (outline, sm). Write `toast.action.label`                       |
| `ScToastClose`       | `button[scToastClose]`         | Closes the toast: the style's button, `variant` / `size` (ghost, icon-sm), at the end of the row, muted until hovered. Write its icon and name it |
| `ScToast`            | `div[scToast]`                 | The toast, your template's root: the style's look, `data-type`, its place in the stack, swipe to dismiss                                          |
| `ScToastStack`       | `div[scToastStack]`            | The stack — the toaster creates it in an overlay: don't place it yourself                                                                         |

## Service

### ScToaster

```typescript
@Service()
class ScToaster {
  // The toasts shown
  readonly toasts: Signal<ScToastData[]>;

  // Show a toast, returns its id. With the id of one that shows: that one changes
  add(config: ScToastConfig): string;

  // Change a toast in place; its timer starts again
  update(id: string, config: ScToastConfig): void;

  // A loading toast while the promise runs, then a success or an error one. Returns the promise
  promise<T>(promise: Promise<T>, config: ScToastPromiseConfig<T>): Promise<T>;

  // Close one, or all of them without an id
  close(id?: string): void;
}
```

### ScToastConfig

```typescript
type ScToastConfig = Partial<ScToastData>;

interface ScToastData {
  id: string;
  title?: string;
  description?: string;
  type: ScToastType;
  action?: {
    label: string;
    onClick: () => void;
  };
  // The toaster's `timeout` when left out (a loading toast: 0). 0 keeps it
  timeout: number;
  // 'high': said at once by a screen reader. Default 'low'
  priority: ScToastPriority;
  // Where it shows; the toaster's `position` when left out
  position: ScToastPosition;
  // An element it shows beside, out of the stack, and on which side ('top')
  anchor?: Element;
  side?: 'top' | 'bottom' | 'left' | 'right' | 'inline-start' | 'inline-end';
}
```

## Config

The toaster's settings go in `provideSemanticComponents`, the libraries' settings, under `toaster`. All are optional:

```typescript
// app.config.ts
providers: [
  provideSemanticComponents({
    toaster: {
      position: 'bottom-end', // where toasts show when add() gives no position
      timeout: 5000, // ms, when add() gives no timeout; 0 keeps them
      visibleToasts: 3, // how many show, stacked
      maxToasts: 5, // how many are kept; the oldest goes past it
      layout: 'stacked', // or 'list': always spread out
      hotkey: ['F6'], // moves focus to the toasts
    },
  }),
];
```

## Usage

### 1. Write how a toast looks (once, in your app)

```html
<!-- app.html -->
<router-outlet />

<ng-template scToastTemplate let-toast label="Notifications, F6">
  <div scToast>
    @if (toast.type === 'success') {
    <span scToastIcon><svg siCircleCheckIcon></svg></span>
    }
    <div class="flex min-w-0 flex-1 flex-col gap-1">
      @if (toast.title) {
      <div scToastTitle>{{ toast.title }}</div>
      } @if (toast.description) {
      <div scToastDescription>{{ toast.description }}</div>
      }
    </div>
    @if (toast.action) {
    <button scToastAction>{{ toast.action.label }}</button>
    }
    <button scToastClose><svg siXIcon></svg><span class="sr-only">Close</span></button>
  </div>
</ng-template>
```

The library writes no text and no icon: they are yours, translated as you like. In development, showing a toast with no `scToastTemplate` warns.

### 2. Show toasts

```typescript
export class MyComponent {
  private readonly toaster = inject(ScToaster);

  save(): void {
    this.toaster.add({ type: 'success', description: 'Your changes have been saved.' });
  }

  upload(): void {
    this.toaster.add({
      title: 'File uploaded',
      description: 'photo.jpg has been uploaded.',
      action: { label: 'View', onClick: () => this.router.navigate(['/files']) },
    });
  }
}
```

### 3. Update a toast, or follow a promise

```typescript
const id = this.toaster.add({ type: 'loading', description: 'Uploading…' });
// later
this.toaster.update(id, { type: 'success', description: 'Uploaded.' });

// or, the same in one call
this.toaster.promise(this.api.save(), {
  loading: { description: 'Saving…' },
  success: (result) => ({ description: `${result.name} saved.` }),
  error: { description: 'Could not save.' },
});
```

An update replaces the fields it gives and keeps the others; the timer starts again. A new type without a `timeout` takes that type's own (a loading toast stays; the others take the toaster's `timeout`).

With an `id` of your own, `add` does both: it shows the toast, or changes it if it still shows. So a button clicked twice gives one toast:

```typescript
this.toaster.add({ id: 'cart', type: 'success', description: `${count} items in your cart` });
```

### 4. Beside an element

With an `anchor`, a toast shows beside that element, small and out of the stack: "Copied", by its button. `side` says where (`top`; the other side where there is no room). Your template writes it too: `toast.anchor` tells it, to leave out the icon or the close.

```html
<button scButton #button (click)="copy(button)">Copy</button>
```

```typescript
this.toaster.add({ id: 'copied', anchor: button, description: 'Copied', timeout: 1500 });
```

## Types

| Type      | Looks                                              |
| --------- | -------------------------------------------------- |
| `default` | The popover's colours                              |
| `success` | Its title, description and icon in `--sc-success`  |
| `info`    | As `default`; your icon tells it                   |
| `warning` | Its title, description and icon in `--sc-warning`  |
| `error`   | Its title, description and icon in `--destructive` |
| `loading` | As `default`; `scToastIcon` spins. Stays           |

## The stack

Toasts at one position stack, the newest in front and up to `visibleToasts` showing. Hovering or focusing them spreads them out (with `layout: 'list'`, they always are), and pauses their timers — new ones there wait too — until the pointer and focus leave.

## Positions

`top-start`, `top-center`, `top-end`, `bottom-start`, `bottom-center`, `bottom-end` — start and end follow the text's direction (start is on the right in Arabic or Hebrew). Each toast shows at its own position, in a stack with the others there: showing one somewhere else leaves the rest where they are.

The toasts are one stack for the whole app, following the page's direction (`<html dir>`), not a `dir="rtl"` around where `add` is called: so the showcase has no right-to-left example.

```ts
this.toaster.add({ position: 'top-center', description: 'Copied.' });
```

Toasts stay 1rem from the window's edge. Where a bar is fixed there (a phone's tabs, a header), say how far with `--sc-toast-offset`: from the top for the `top-*` positions, from the bottom for the `bottom-*` ones. It is a CSS variable, so the breakpoint and the safe area are yours to write:

```css
/* styles.css: above a phone's tabs */
@media (width < 48rem) {
  :root {
    --sc-toast-offset: calc(5.5rem + env(safe-area-inset-bottom));
  }
}
```

## Accessibility

- The stack is one stable polite live region (`aria-live="polite"`): each new toast is announced as it appears, without interrupting. With `priority: 'high'` an alert says it at once: for what can't wait, an error.
- **Timing:** a toast's timer pauses while its stack is hovered or focused, so it can be read and its action reached; `timeout: 0` keeps it until closed.
- **Keyboard:** F6 moves focus to the toasts, Tab to each one, with its own ring (a `dialog` named by its title, an `alertdialog` when urgent). Escape closes the toast that has the focus, which goes to the next one, or back where it was; from the stack itself, Escape goes back. The toaster's `hotkey` (`KeyboardEvent` codes and modifiers, e.g. `['altKey', 'KeyT']`) changes the key. Write it in `label` — the region's name — so it can be found.
- A click on a toast doesn't hold the stack open: only the pointer over it, or focus from the keyboard, does.
- The close and action buttons are yours: name the icon-only close button (`<span class="sr-only">Close</span>`) — in development, an unnamed one warns.
- Swiping a toast away closes it.

## Styling

shadcn's Toast: `border bg-popover text-popover-foreground shadow-lg`, its corners the style's (`toast.toast`: `rounded-2xl`, `rounded-md` in mira, none in lyra and sera); the stack's focus ring takes them too (`toast.list`). Its type colours its title, description and icon, the Alert's way (`success`, `warning`, `error`; not `info`, its icon is enough), not its buttons — not shadcn's, which colours only the error icon. A row (`p-4 gap-3`): your icon, the text column (`flex min-w-0 flex-1 flex-col gap-1`, yours), the action, the close. The stack as shadcn's: `max-w-sm` (the screen's width on a phone), each toast behind showing 12px and 10% smaller, 12px apart when spread out.

Not shadcn's: the six positions (shadcn's bottom end only), `--sc-toast-offset`, and the enter and leave animations (Angular's `animate.enter` / `animate.leave` with tw-animate).
