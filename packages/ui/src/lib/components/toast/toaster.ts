import { _IdGenerator } from '@angular/cdk/a11y';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { Service, inject, signal } from '@angular/core';
import { SC_CONFIG } from '../../config/config';
import { toastGroup } from './toast-layout';
import { ScToastStack } from './toast-stack';
import type { ScToastTemplate } from './toast-template';
import {
  ScToastConfig,
  ScToastData,
  ScToastPromiseConfig,
  ScToasterConfig,
} from './toast-types';

interface ScToastTimer {
  remaining: number;
  startedAt: number;
  timeout?: ReturnType<typeof setTimeout>;
}

@Service()
export class ScToaster {
  private readonly toastsSignal = signal<ScToastData[]>([]);
  readonly toasts = this.toastsSignal.asReadonly();

  /** Its settings: `provideSemanticComponents({ toaster })`, then the defaults. */
  readonly ɵconfig: Required<ScToasterConfig> = {
    position: 'bottom-end',
    timeout: 5000,
    visibleToasts: 3,
    maxToasts: 5,
    layout: 'stacked',
    hotkey: ['F6'],
    ...inject(SC_CONFIG).toaster,
  };

  /** How a toast looks: your `scToastTemplate`. */
  readonly ɵtemplate = signal<ScToastTemplate | null>(null);

  private readonly heldSignal = signal<ReadonlySet<string>>(new Set());
  /** The groups (`toastGroup`) hovered or focused: expanded, their timers paused. */
  readonly ɵheld = this.heldSignal.asReadonly();

  private readonly timers = new Map<string, ScToastTimer>();

  private readonly idGenerator = inject(_IdGenerator);
  private readonly overlay = inject(Overlay);

  private overlayRef: OverlayRef | null = null;

  /**
   * Shows a toast — as your `scToastTemplate` writes it — and returns its id.
   * With the `id` of a toast that shows, changes that one (`update`).
   */
  add(config: ScToastConfig): string {
    if (typeof ngDevMode !== 'undefined' && ngDevMode && !this.ɵtemplate()) {
      console.warn(
        'ScToaster: write how a toast looks once, in your app: <ng-template scToastTemplate let-toast>.',
      );
    }
    if (config.id !== undefined && this.find(config.id)) {
      this.update(config.id, config);
      return config.id;
    }
    this.ensureOverlay();

    const toast = this.toastFrom(
      config.id ?? this.idGenerator.getId('sc-toast-'),
      config,
    );

    // Past the limit, the oldest goes — of the stacks: one beside its element isn't theirs.
    const current = this.toastsSignal().filter((t) => !t.anchor);
    if (!toast.anchor && current.length >= this.ɵconfig.maxToasts) {
      this.close(current[0].id);
    }

    this.toastsSignal.update((toasts) => [...toasts, toast]);
    this.schedule(toast);
    return toast.id;
  }

  /**
   * Changes a toast in place: the fields `config` gives replace its own, and
   * its timer starts again, as if just shown. Nothing happens once it is gone.
   */
  update(id: string, config: ScToastConfig): void {
    const current = this.find(id);
    if (!current) return;

    const toast = this.toastFrom(id, {
      ...current,
      ...config,
      // A new type without a timeout takes that type's own.
      timeout:
        config.timeout ??
        (config.type === undefined ? current.timeout : undefined),
    });
    this.toastsSignal.update((toasts) =>
      toasts.map((t) => (t.id === id ? toast : t)),
    );
    this.schedule(toast);
  }

  /**
   * A loading toast while `promise` runs, which becomes a success or an error
   * toast when it settles. Returns `promise`.
   */
  promise<T>(promise: Promise<T>, config: ScToastPromiseConfig<T>): Promise<T> {
    const id = this.add({ ...config.loading, type: 'loading' });
    promise.then(
      (value) => {
        const success =
          typeof config.success === 'function'
            ? config.success(value)
            : config.success;
        this.update(id, { ...success, type: 'success' });
      },
      (error: unknown) => {
        const failure =
          typeof config.error === 'function'
            ? config.error(error)
            : config.error;
        this.update(id, { ...failure, type: 'error' });
      },
    );
    return promise;
  }

  /**
   * Holds a group's toasts (`toastGroup`) while they are hovered or focused:
   * their timers pause, and new ones there wait too.
   */
  ɵhold(group: string): void {
    if (this.heldSignal().has(group)) return;
    this.heldSignal.update((held) => new Set([...held, group]));
    for (const toast of this.toastsIn(group)) {
      const timer = this.timers.get(toast.id);
      if (timer) this.stop(timer);
    }
  }

  /** Lets a group's toasts go again: their timers resume. */
  ɵrelease(group: string): void {
    if (!this.heldSignal().has(group)) return;
    this.heldSignal.update(
      (held) => new Set([...held].filter((g) => g !== group)),
    );
    for (const toast of this.toastsIn(group)) {
      const timer = this.timers.get(toast.id);
      if (timer) this.run(toast.id, timer);
    }
  }

  /** Closes a toast, by its id; all of them without one. */
  close(id?: string): void {
    if (id === undefined) {
      for (const toast of this.toastsSignal()) this.clearTimer(toast.id);
      this.toastsSignal.set([]);
      this.heldSignal.set(new Set());
      return;
    }
    this.clearTimer(id);
    const toast = this.find(id);

    // Out of the list: Angular plays its exit animation, then removes it.
    this.toastsSignal.update((toasts) => toasts.filter((t) => t.id !== id));

    // Its group is empty: nothing is hovered or focused there any more.
    if (toast && !this.toastsIn(toastGroup(toast)).length) {
      this.ɵrelease(toastGroup(toast));
    }
  }

  private find(id: string): ScToastData | undefined {
    return this.toastsSignal().find((toast) => toast.id === id);
  }

  private toastFrom(id: string, config: ScToastConfig): ScToastData {
    const type = config.type ?? 'default';
    return {
      id,
      position: config.position ?? this.ɵconfig.position,
      title: config.title,
      description: config.description,
      type,
      priority: config.priority ?? 'low',
      anchor: config.anchor,
      side: config.side,
      action: config.action,
      timeout:
        config.timeout ?? (type === 'loading' ? 0 : this.ɵconfig.timeout),
    };
  }

  private toastsIn(group: string): ScToastData[] {
    return this.toastsSignal().filter((toast) => toastGroup(toast) === group);
  }

  /** A new timer for the toast — waiting while its group is held. */
  private schedule(toast: ScToastData): void {
    this.clearTimer(toast.id);
    if (toast.timeout <= 0) return;

    const timer: ScToastTimer = { remaining: toast.timeout, startedAt: 0 };
    this.timers.set(toast.id, timer);
    if (!this.heldSignal().has(toastGroup(toast))) this.run(toast.id, timer);
  }

  private run(id: string, timer: ScToastTimer): void {
    if (timer.timeout) return;
    timer.startedAt = performance.now();
    timer.timeout = setTimeout(() => this.close(id), timer.remaining);
  }

  private stop(timer: ScToastTimer): void {
    if (!timer.timeout) return;
    clearTimeout(timer.timeout);
    timer.timeout = undefined;
    timer.remaining = Math.max(
      0,
      timer.remaining - (performance.now() - timer.startedAt),
    );
  }

  private clearTimer(id: string): void {
    const timer = this.timers.get(id);
    if (timer?.timeout) clearTimeout(timer.timeout);
    this.timers.delete(id);
  }

  private ensureOverlay(): void {
    if (this.overlayRef) {
      return;
    }

    this.overlayRef = this.overlay.create({
      positionStrategy: this.overlay.position().global(),
      hasBackdrop: false,
    });

    const portal = new ComponentPortal(ScToastStack);
    this.overlayRef.attach(portal);
  }
}
