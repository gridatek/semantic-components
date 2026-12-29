import { Toolbar, ToolbarWidget } from '@angular/aria/toolbar';
import { type Signal, computed, inject } from '@angular/core';

/**
 * For a part that binds its own `tabindex` and may be a toolbar's widget
 * (`scToolbarWidget` beside it): the toolbar's Tab stop, one for all its
 * widgets, which the part's binding would otherwise override. Null outside a
 * toolbar. In an injection context.
 */
export function ɵinjectToolbarTabIndex(): Signal<0 | -1> | null {
  const widget = inject(ToolbarWidget, { self: true, optional: true });
  if (!widget) return null;
  const toolbar = inject(Toolbar);
  return computed(() => (widget.active() && !toolbar.disabled() ? 0 : -1));
}
