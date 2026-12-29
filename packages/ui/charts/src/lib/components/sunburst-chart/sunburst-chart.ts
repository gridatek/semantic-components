import {
  Component,
  DestroyRef,
  ViewEncapsulation,
  computed,
  inject,
  input,
} from '@angular/core';
import { cn } from 'cn';
import { arc } from 'd3-shape';
import { ɵchartColor } from '../chart/chart-color';
import {
  SC_CHART_SERIES,
  type ScChartLabelPoint,
  type ScChartLabelPosition,
  type ScChartSeriesLabels,
  anchorAt,
} from '../chart/chart-series';
import { ScChartState, numberOf } from '../chart/chart-state';

interface ScSunburstChartRing {
  /** A leaf's row; a group's, -1. */
  index: number;
  name: string;
  path: string;
  color: string;
  middle: number;
  inner: number;
  outer: number;
}

/** A point at an angle (0 at the top, clockwise) and a radius, around (0, 0). */
const around = (angle: number, radius: number) => ({
  x: radius * Math.sin(angle),
  y: -radius * Math.cos(angle),
});

/**
 * A series as a sunburst: its rows' groups (`groupKey`) as an inner ring, each
 * its rows' total, and the rows around them, in their group's color
 * (`--color-<group>`).
 */
@Component({
  selector: 'g[scChartSunburst]',
  providers: [{ provide: SC_CHART_SERIES, useExisting: ScChartSunburst }],
  template: `
    @for (group of groups(); track group.name) {
      <svg:path
        class="stroke-background"
        [attr.d]="group.path"
        [attr.fill]="group.color"
        [attr.stroke-width]="strokeWidth()"
      />
    }
    @for (leaf of leaves(); track leaf.index) {
      <svg:path
        class="stroke-background"
        [attr.d]="leaf.path"
        [attr.fill]="leaf.color"
        [attr.fill-opacity]="leaf.index === active() ? 1 : 0.7"
        [attr.stroke-width]="strokeWidth()"
        (pointerenter)="point(leaf.index)"
      />
    }
    <ng-content />
  `,
  host: {
    'data-slot': 'chart-sunburst',
    '[attr.data-key]': 'key()',
    '[attr.transform]': 'transform()',
    '[class]': 'class()',
  },
  encapsulation: ViewEncapsulation.None,
})
export class ScChartSunburst implements ScChartSeriesLabels {
  private readonly state = inject(ScChartState);

  readonly classInput = input<string>('', { alias: 'class' });
  /** The series' key in the rows: each row's value. */
  readonly key = input.required<string>();
  /** The key of each row's group: the inner ring. */
  readonly groupKey = input.required<string>();
  /** Its hole, as a share of the radius. */
  readonly innerRadius = input(0.3);
  /** Where the groups' ring ends and the rows' begins, as a share of the radius. */
  readonly splitRadius = input(0.65);
  /** The line between slices, in px (0: none). */
  readonly strokeWidth = input(2);
  /** Its arcs' corners' rounding, in px. Unset: the style's (the style's `--sc-chart-bar-radius`, as the bars'). */
  readonly cornerRadius = input<number | undefined>(undefined);

  private readonly active = this.state.activeIndex;

  private readonly transform = computed(() => {
    const { cx, cy } = this.state.circle();
    return `translate(${cx},${cy})`;
  });

  private readonly groupOf = (index: number) =>
    String(this.state.data()[index]?.[this.groupKey()] ?? '');

  /** The rows, by group, in the order the groups come in. */
  private readonly order = computed(() => {
    const rows = this.state.data();
    const names = [...new Set(rows.map((_, index) => this.groupOf(index)))];
    return names.map((name) => ({
      name,
      indices: rows.map((_, i) => i).filter((i) => this.groupOf(i) === name),
    }));
  });

  private readonly rings = computed(() => {
    const rows = this.state.data();
    const key = this.key();
    const [start, end] = this.state.angles();
    const { radius } = this.state.circle();
    const value = (index: number) => Math.max(0, numberOf(rows[index][key]));
    const total = rows.reduce((sum, _, index) => sum + value(index), 0) || 1;
    const per = (end - start) / total;
    const inner = radius * this.innerRadius();
    const split = radius * this.splitRadius();
    // Its corners: yours, else the style's (measured: a path can't take CSS).
    const corners = arc().cornerRadius(
      this.cornerRadius() ?? this.state.barRadius(),
    );
    const path = (a0: number, a1: number, r0: number, r1: number) =>
      corners({
        innerRadius: r0,
        outerRadius: r1,
        startAngle: a0,
        endAngle: a1,
      }) ?? '';
    const groups: ScSunburstChartRing[] = [];
    const leaves: ScSunburstChartRing[] = [];
    let angle = start;
    for (const group of this.order()) {
      const from = angle;
      const color = ɵchartColor(group.name);
      for (const index of group.indices) {
        const to = angle + value(index) * per;
        leaves.push({
          index,
          name: this.state.categories()[index],
          path: path(angle, to, split, radius),
          color,
          middle: (angle + to) / 2,
          inner: split,
          outer: radius,
        });
        angle = to;
      }
      groups.push({
        index: -1,
        name: group.name,
        path: path(from, angle, inner, split),
        color,
        middle: (from + angle) / 2,
        inner,
        outer: split,
      });
    }
    return { groups, leaves };
  });

  private readonly groups = computed(() => this.rings().groups);
  private readonly leaves = computed(() => this.rings().leaves);

  private readonly class = computed(() => cn(this.classInput()));

  constructor() {
    const unregister = this.state.register({
      key: this.key,
      kind: 'sunburst',
      stack: computed(() => null),
      colorBy: computed(() => 'category' as const),
      colorOf: (index) => ɵchartColor(this.groupOf(index)),
      // The keyboard's item: its arc's outer edge, at its middle.
      anchor: (index) => {
        const leaf = this.leaves().find((l) => l.index === index);
        if (!leaf) return null;
        const { cx, cy } = this.state.circle();
        const p = around(leaf.middle, leaf.outer);
        return { x: cx + p.x, y: cy + p.y, width: 0, height: 0 };
      },
      legend: computed(() => this.order().map((group) => group.name)),
    });
    inject(DestroyRef).onDestroy(unregister);
  }

  private point(index: number): void {
    this.state.activeIndex.set(index);
  }

  ɵlabelPoints(
    position: ScChartLabelPosition,
    offset: number,
  ): ScChartLabelPoint[] {
    const rows = this.state.data();
    return this.leaves()
      .map((leaf) => {
        const value = numberOf(rows[leaf.index]?.[this.key()]);
        // Outside: beyond its edge; else in its middle.
        if (position === 'outside')
          return {
            index: leaf.index,
            value,
            ...around(leaf.middle, leaf.outer + offset),
            anchor: anchorAt(leaf.middle),
            baseline: 'middle' as const,
          };
        return {
          index: leaf.index,
          value,
          ...around(leaf.middle, (leaf.inner + leaf.outer) / 2),
          anchor: 'middle' as const,
          baseline: 'middle' as const,
        };
      })
      .sort((a, b) => a.index - b.index);
  }
}
