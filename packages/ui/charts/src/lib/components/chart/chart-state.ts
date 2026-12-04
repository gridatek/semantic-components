import { Directionality } from '@angular/cdk/bidi';
import { Service, type Signal, computed, inject, signal } from '@angular/core';
import { SC_CONFIG } from '@semantic-components/ui';
import {
  type ScaleBand,
  type ScalePoint,
  scaleBand,
  scaleLinear,
  scalePoint,
} from 'd3-scale';
import { stack, stackOffsetDiverging, stackOffsetExpand } from 'd3-shape';
import { ɵchartColorName } from './chart-color';
import './chart-config';
import { scChartNiceTicks } from './chart-nice-ticks';
import type {
  ScChartConfig,
  ScChartDatum,
  ScChartLayout,
  ScChartMargin,
  ScChartStackOffset,
} from './chart-types';

/** A series drawn in the plot, as it registers. */
export interface ScChartSeries {
  readonly key: Signal<string>;
  readonly kind:
    | 'area'
    | 'bar'
    | 'line'
    | 'scatter'
    | 'pie'
    | 'radial'
    | 'radar'
    | 'funnel'
    | 'treemap'
    | 'sunburst'
    | 'sankey';
  /** A row's color, when the series knows it better (a sunburst's group, a sankey's source). */
  readonly colorOf?: (index: number) => string;
  /** A scatter's: the key of its rows' x values (a numeric axis). */
  readonly xKey?: Signal<string>;
  readonly stack: Signal<string | null>;
  /**
   * Its colors and names: its key's (one per series), or each row's category
   * (a pie's slices, radial bars of one series).
   */
  readonly colorBy?: Signal<'key' | 'category'>;
  /** What its legend lists, when not its key or categories: a sunburst's groups, a sankey's nodes. */
  readonly legend?: Signal<readonly string[]>;
  /**
   * Where its row's item is, in the plot (px): what the tooltip goes beside
   * when the keyboard reaches it — a slice, a box. Left out: the category's.
   */
  readonly anchor?: (index: number) => ScChartBox | null;
  /**
   * Radial bars: their rings' middles, from the center (px) — the polar
   * grid's circles go there, as Recharts' (a ring per category).
   */
  readonly rings?: Signal<readonly number[]>;
}

/** A box in the plot, in px. */
export interface ScChartBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Which side of the plot an axis is on (Recharts' `orientation`): left or
 * right beside it, top or bottom along it.
 */
export type ScChartAxisSide = 'left' | 'right' | 'top' | 'bottom';

/** What an axis tells the chart: its room, and how it runs. */
export interface ScChartAxis {
  /** Beside the plot: the room its labels take, in px. */
  readonly width: Signal<number>;
  /** It runs backwards (Recharts'): unset, the chart's default. */
  readonly reversed: Signal<boolean | undefined>;
  /** Its side (Recharts'); unset, the chart's default. */
  readonly orientation: Signal<ScChartAxisSide | undefined>;
  /** Hidden (Recharts' `hide`): no room, nothing drawn; its settings still hold. */
  readonly hide?: Signal<boolean>;
  /** Its values' range, fixed (Recharts' `domain`): else from the data. */
  readonly domain?: Signal<readonly [number, number] | undefined>;
}

/** What the container gives: the rows and the series' names and colors. */
export interface ScChartSource {
  readonly data: Signal<readonly ScChartDatum[]>;
  readonly config: Signal<ScChartConfig>;
}

/** What the plot gives: the category key, the room around, the stacking, the angles. */
export interface ScChartPlotSource {
  readonly categoryKey: Signal<string>;
  readonly margin: Signal<ScChartMargin>;
  readonly stackOffset: Signal<ScChartStackOffset>;
  /** `horizontal`: categories along the bottom; `vertical`: down the side (bars across). */
  readonly layout: Signal<ScChartLayout>;
  /** Polar charts: where they start and end, in degrees (0 at the top, clockwise). */
  readonly startAngle: Signal<number | undefined>;
  readonly endAngle: Signal<number | undefined>;
}

/** A value, as a number (`NaN` and the rest as 0). */
export const numberOf = (value: unknown): number =>
  typeof value === 'number' ? value : Number(value) || 0;

/** A scatter's range, a tenth wider each way: its points clear of the edges. */
const padded = (low: number, high: number): [number, number] => {
  const room = (high - low) / 10;
  return [low - room, high + room];
};

/** The room an axis along the bottom takes, in px. */
const AXIS_HEIGHT = 24;

/** Recharts' margin when the plot gives none. */
export const SC_CHART_DEFAULT_MARGIN: ScChartMargin = {
  top: 5,
  right: 5,
  bottom: 5,
  left: 5,
};

/**
 * One chart's state, shared by its parts: the rows, the series registered in
 * the plot, the size, and from them the scales and the stacks. Provided by
 * `scChart`; the container and the plot give it their inputs.
 */
@Service({ autoProvided: false })
export class ScChartState {
  readonly source = signal<ScChartSource | null>(null);
  readonly plot = signal<ScChartPlotSource | null>(null);
  readonly series = signal<readonly ScChartSeries[]>([]);

  /** The plot's size, in px (a guess until measured, and on the server). */
  readonly width = signal(320);
  readonly height = signal(200);
  /** The plot has measured itself: its shapes are where they belong. */
  readonly measured = signal(false);
  /**
   * The plot has been seen (a third of it in view, once): the series enter
   * then — not while out of view (further down a page, in a closed panel).
   */
  readonly seen = signal(false);
  /** Where the plot is in the chart, in px: for the tooltip. */
  readonly offset = signal({ x: 0, y: 0 });
  /** The axes, while there are: their room, direction and side. */
  readonly categoryAxis = signal<ScChartAxis | null>(null);
  readonly valueAxis = signal<ScChartAxis | null>(null);
  /** The value axis's tick count (5 without one): it sets the domain, as in Recharts. */
  readonly valueTickCount = signal(5);

  /** Categories down the side, values across. */
  readonly vertical = computed(() => this.plot()?.layout() === 'vertical');

  private readonly direction = inject(Directionality);
  private readonly followDirection =
    inject(SC_CONFIG).charts?.followDirection ?? false;
  /**
   * Mirrored by default: the app follows the direction
   * (`charts.followDirection`) and this chart's is right to left: axes from
   * the right, circles from 9 o'clock clockwise (a radar counterclockwise),
   * treemaps and sankeys from the right, the arrows the way it's drawn.
   */
  readonly mirrored = computed(
    () => this.followDirection && this.direction.valueSignal() === 'rtl',
  );
  /**
   * The categories run backwards (a scatter's x values too): the axis's own
   * `reversed`, else mirrored across (from the right).
   */
  readonly categoryReversed = computed(
    () =>
      this.categoryAxis()?.reversed() ??
      (this.mirrored() && !this.vertical() && !this.shaped()),
  );
  /**
   * The values run backwards: the axis's own `reversed`, else mirrored
   * across (bars from the right, in a `vertical` layout).
   */
  readonly valueReversed = computed(
    () =>
      this.valueAxis()?.reversed() ??
      (this.mirrored() && this.vertical() && !this.shaped()),
  );
  /** The side of the axis beside the plot: its own `orientation`, else the right when mirrored. */
  readonly sideAxisSide = computed<'left' | 'right'>(() => {
    const axis = this.vertical() ? this.categoryAxis() : this.valueAxis();
    const side = axis?.orientation();
    return side === 'left' || side === 'right'
      ? side
      : this.mirrored()
        ? 'right'
        : 'left';
  });

  /** Polar charts: the room the labels around them take, set by them. */
  readonly polarPadding = signal(0);

  /**
   * The style's corner radius (`--sc-chart-bar-radius`), in px: for shapes
   * drawn as paths (radial bars), which can't take it from CSS. Measured with
   * the plot's size, once it's laid out; 0 until then (and on the server).
   */
  readonly barRadius = signal(0);

  /** The category pointed at, or reached by the keyboard. */
  readonly activeIndex = signal<number | null>(null);
  /** Where the pointer is, on the screen (client px); null with the keyboard. */
  readonly pointer = signal<{
    x: number;
    y: number;
    /** `mouse`, `pen` or `touch`: a finger hides more, and the tooltip goes above it. */
    type: string;
  } | null>(null);
  /** The plot's element: the tooltip measures the item it goes beside. */
  readonly plotElement = signal<Element | null>(null);

  readonly data = computed(() => this.source()?.data() ?? []);
  readonly config = computed(() => this.source()?.config() ?? {});

  /**
   * Each series' color, as `--color-<key>`: on the chart, and on the tooltip,
   * whose overlay is outside it.
   */
  readonly colors = computed(() =>
    Object.fromEntries(
      Object.entries(this.config())
        .filter(([, series]) => series.color)
        .map(([key, series]) => [ɵchartColorName(key), series.color]),
    ),
  );
  readonly stackOffset = computed(() => this.plot()?.stackOffset() ?? 'none');

  /** Each category's name, from the plot's `categoryKey`. */
  readonly categories = computed(() => {
    const key = this.plot()?.categoryKey() ?? '';
    return this.data().map((row) => String(row[key] ?? ''));
  });

  /**
   * The plot's drawing area, inside the margin and the axes: the axis on the
   * side takes its width, the one along the bottom its height.
   */
  readonly area = computed(() => {
    const margin = this.plot()?.margin() ?? SC_CHART_DEFAULT_MARGIN;
    const [side, below] = this.vertical()
      ? [this.categoryAxis(), this.valueAxis()]
      : [this.valueAxis(), this.categoryAxis()];
    // The axis beside it: on its left, or its right; hidden, no room.
    const room = side && !side.hide?.() ? side.width() : 0;
    const onRight = this.sideAxisSide() === 'right';
    const left = margin.left + (onRight ? 0 : room);
    // The one along it: under it, or above (`top`).
    const along = below && !below.hide?.() ? AXIS_HEIGHT : 0;
    const above = below?.orientation() === 'top';
    const top = margin.top + (above ? along : 0);
    const right = Math.max(
      left,
      this.width() - margin.right - (onRight ? room : 0),
    );
    const bottom = Math.max(
      top,
      this.height() - margin.bottom - (above ? 0 : along),
    );
    return { left, top, right, bottom };
  });

  /** With bars, a band per category; else a point. */
  readonly banded = computed(() =>
    this.series().some((series) => series.kind === 'bar'),
  );

  /** Where each category is: along the bottom, or down the side. */
  readonly categoryScale = computed<ScaleBand<number> | ScalePoint<number>>(
    () => {
      const { left, top, right, bottom } = this.area();
      const forward: [number, number] = this.vertical()
        ? [top, bottom]
        : [left, right];
      const range: [number, number] = this.categoryReversed()
        ? [forward[1], forward[0]]
        : forward;
      const indices = this.data().map((_, index) => index);
      return this.banded()
        ? scaleBand<number>()
            .domain(indices)
            .range(range)
            .paddingInner(0.2)
            .paddingOuter(0.1)
        : scalePoint<number>().domain(indices).range(range);
    },
  );

  /** Each series' [low, high] per row: within its stack, else from 0 — a scatter's, its value. */
  readonly extents = computed(() => {
    const rows = this.data() as ScChartDatum[];
    const expand = this.stackOffset() === 'expand';
    const result = new Map<string, (readonly [number, number])[]>();
    const groups = new Map<string, string[]>();
    for (const series of this.series()) {
      const key = series.key();
      const group = series.stack() ?? (expand ? `\u0000${key}` : null);
      if (series.kind === 'scatter') {
        result.set(
          key,
          rows.map((row) => [numberOf(row[key]), numberOf(row[key])] as const),
        );
      } else if (group === null) {
        result.set(
          key,
          rows.map((row) => [0, numberOf(row[key])] as const),
        );
      } else {
        const keys = groups.get(group) ?? [];
        if (!keys.includes(key)) keys.push(key);
        groups.set(group, keys);
      }
    }
    for (const keys of groups.values()) {
      const layers = stack<ScChartDatum, string>()
        .keys(keys)
        .value((row, key) => numberOf(row[key]))
        .offset(expand ? stackOffsetExpand : stackOffsetDiverging)(rows);
      for (const layer of layers)
        result.set(
          layer.key,
          layer.map((point) => [point[0], point[1]] as const),
        );
    }
    return result;
  });

  /**
   * The value axis's ticks, Recharts' nice ones (from 0): their first and last
   * are the value scale's domain. A scatter's: the scale's own ticks.
   */
  readonly valueTicks = computed<number[]>(() => {
    // Its range fixed by the value axis (Recharts' domain): ticks within it.
    const fixed = this.valueAxis()?.domain?.();
    if (fixed) return scaleLinear().domain(fixed).ticks(this.valueTickCount());
    if (this.stackOffset() === 'expand')
      return scChartNiceTicks(0, 1, this.valueTickCount());
    const scatter = this.xKey() !== null;
    let low = scatter ? Infinity : 0;
    let high = scatter ? -Infinity : 0;
    for (const extent of this.extents().values())
      for (const [a, b] of extent) {
        low = Math.min(low, a, b);
        high = Math.max(high, a, b);
      }
    if (!Number.isFinite(low)) [low, high] = [0, 0];
    if (high === low) high = low + 1;
    // A scatter's: its values' own range, not from 0.
    if (scatter)
      return scaleLinear()
        .domain(padded(low, high))
        .nice()
        .ticks(this.valueTickCount());
    return scChartNiceTicks(low, high, this.valueTickCount());
  });

  /** Where each value is: up from the bottom, or across from the side. */
  readonly valueScale = computed(() => {
    const { left, top, right, bottom } = this.area();
    const forward: [number, number] = this.vertical()
      ? [left, right]
      : [bottom, top];
    const range: [number, number] = this.valueReversed()
      ? [forward[1], forward[0]]
      : forward;
    if (this.stackOffset() === 'expand')
      return scaleLinear().domain([0, 1]).range(range);
    const fixed = this.valueAxis()?.domain?.();
    const ticks = this.valueTicks();
    return scaleLinear()
      .domain(fixed ?? [ticks[0], ticks[ticks.length - 1]])
      .range(range);
  });

  /** Within a band, a slot per bar stack (or unstacked bar series). */
  readonly barSlots = computed(() => {
    const slots: string[] = [];
    for (const series of this.series())
      if (series.kind === 'bar') {
        const slot = series.stack() ?? `\u0000${series.key()}`;
        if (!slots.includes(slot)) slots.push(slot);
      }
    return scaleBand<string>()
      .domain(slots)
      .range([0, this.categoryScale().bandwidth()])
      .padding(slots.length > 1 ? 0.1 : 0);
  });

  /** A scatter's x key: the plot's x axis is then numeric, its values'. */
  readonly xKey = computed(
    () =>
      this.series()
        .find((s) => s.xKey)
        ?.xKey?.() ?? null,
  );

  /** With a scatter: the x values' scale. */
  readonly xScale = computed(() => {
    const key = this.xKey();
    const { left, right } = this.area();
    const values = key ? this.data().map((row) => numberOf(row[key])) : [0];
    const low = Math.min(...values);
    const high = Math.max(...values);
    return scaleLinear()
      .domain(padded(low, high === low ? low + 1 : high))
      .nice()
      .range(this.categoryReversed() ? [right, left] : [left, right]);
  });

  /** The middle of a category, along its axis — a scatter's x — in px. */
  center(index: number): number {
    const key = this.xKey();
    if (key) return this.xScale()(numberOf(this.data()[index]?.[key]));
    const scale = this.categoryScale();
    return (scale(index) ?? 0) + scale.bandwidth() / 2;
  }

  /** A category's value as a point in the plot, in px. */
  at(index: number, value: number): { x: number; y: number } {
    const c = this.center(index);
    const v = this.valueScale()(value);
    return this.vertical() ? { x: v, y: c } : { x: c, y: v };
  }

  /** The category nearest a point, in px. */
  indexAt(px: number, py: number): number | null {
    // A scatter: the nearest point.
    const scatter = this.series().find((s) => s.kind === 'scatter');
    if (scatter) {
      let best: number | null = null;
      let distance = Infinity;
      const key = scatter.key();
      this.data().forEach((row, index) => {
        const p = this.at(index, numberOf(row[key]));
        const d = Math.hypot(p.x - px, p.y - py);
        if (d < distance) {
          distance = d;
          best = index;
        }
      });
      return best;
    }
    const along = this.vertical() ? py : px;
    let best: number | null = null;
    let distance = Infinity;
    for (let index = 0; index < this.data().length; index++) {
      const d = Math.abs(this.center(index) - along);
      if (d < distance) {
        distance = d;
        best = index;
      }
    }
    return best;
  }

  /**
   * Charts of shapes, not along axes (pies, radial bars, radars, funnels,
   * treemaps, sunbursts, sankeys): their shapes say what they point at.
   */
  readonly shaped = computed(() =>
    this.series().some((s) =>
      [
        'pie',
        'radial',
        'radar',
        'funnel',
        'treemap',
        'sunburst',
        'sankey',
      ].includes(s.kind),
    ),
  );

  /** Pies, radial bars, radars, sunbursts: drawn around a center, not along axes. */
  readonly polar = computed(() =>
    this.series().some(
      (s) =>
        s.kind === 'pie' ||
        s.kind === 'radial' ||
        s.kind === 'radar' ||
        s.kind === 'sunburst',
    ),
  );

  /**
   * Polar charts: their center and radius, in px — the part of the circle the
   * angles cover (a half circle: its half and its center), as large as fits.
   */
  readonly circle = computed(() => {
    const { left, top, right, bottom } = this.area();
    const [start, end] = this.angles();
    // The arc's bounds on a circle of radius 1 (y down), its center included.
    const angles = [start, end];
    for (
      let k = Math.ceil((2 * Math.min(start, end)) / Math.PI);
      (k * Math.PI) / 2 <= Math.max(start, end);
      k++
    )
      angles.push((k * Math.PI) / 2);
    const xs = [0, ...angles.map(Math.sin)];
    const ys = [0, ...angles.map((a) => -Math.cos(a))];
    const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
    const [y0, y1] = [Math.min(...ys), Math.max(...ys)];
    const padding = this.polarPadding();
    const width = Math.max(0, right - left - 2 * padding);
    const height = Math.max(0, bottom - top - 2 * padding);
    const radius = Math.min(width / (x1 - x0 || 1), height / (y1 - y0 || 1));
    return {
      cx: left + padding + (width - radius * (x1 - x0)) / 2 - radius * x0,
      cy: top + padding + (height - radius * (y1 - y0)) / 2 - radius * y0,
      radius,
    };
  });

  /**
   * Polar charts: their angles, in radians — 0 at the top, clockwise, as the
   * parts draw them. The plot gives Recharts' (degrees, 0 at 3 o'clock,
   * counterclockwise), and its defaults: 0 to 360, a radar's 90 to −270.
   */
  readonly angles = computed(() => {
    const plot = this.plot();
    const radar = this.series().some((s) => s.kind === 'radar');
    // Mirrored (right to left, the app following it): the defaults turned
    // the other way — from 9 o'clock clockwise, a radar counterclockwise.
    // Angles of the plot's own win.
    const mirror = (degrees: number) =>
      this.mirrored() ? 180 - degrees : degrees;
    const drawn = (degrees: number) => ((90 - degrees) * Math.PI) / 180;
    return [
      drawn(plot?.startAngle() ?? mirror(radar ? 90 : 0)),
      drawn(plot?.endAngle() ?? mirror(radar ? -270 : 360)),
    ] as const;
  });

  /** Radial bars and radars: a value's share of the largest, 0 to 1. */
  readonly share = computed(() => {
    let high = 0;
    for (const extent of this.extents().values())
      for (const [a, b] of extent) high = Math.max(high, a, b);
    const scale = scaleLinear().domain([0, high || 1]);
    return this.series().some((s) => s.kind === 'radar') ? scale.nice() : scale;
  });

  /** A radar's spoke for each category: its angle, in radians. */
  spokeAngle(index: number): number {
    const [start, end] = this.angles();
    const count = this.data().length || 1;
    const full = Math.abs(end - start) >= Math.PI * 2 - 1e-6;
    return (
      start + ((end - start) * index) / (full ? count : Math.max(1, count - 1))
    );
  }

  /** A point at an angle (0 at the top, clockwise) and a radius from the center. */
  point(angle: number, radius: number): { x: number; y: number } {
    const { cx, cy } = this.circle();
    return {
      x: cx + radius * Math.sin(angle),
      y: cy - radius * Math.cos(angle),
    };
  }

  /** The radar spoke nearest a point, in px. */
  spokeAt(px: number, py: number): number | null {
    const count = this.data().length;
    if (!count) return null;
    const { cx, cy } = this.circle();
    const angle = Math.atan2(px - cx, cy - py);
    let best = 0;
    let distance = Infinity;
    for (let index = 0; index < count; index++) {
      const d = Math.abs(
        Math.atan2(
          Math.sin(angle - this.spokeAngle(index)),
          Math.cos(angle - this.spokeAngle(index)),
        ),
      );
      if (d < distance) {
        distance = d;
        best = index;
      }
    }
    return best;
  }

  /** Adds a series; the function returned removes it. */
  register(series: ScChartSeries): () => void {
    this.series.update((all) => [...all, series]);
    return () => this.series.update((all) => all.filter((s) => s !== series));
  }

  /** A series' key colored by category (a pie's): its rows' names and colors are their categories'. */
  readonly categoryKeys = computed(
    () =>
      new Set(
        this.series()
          .filter((s) => s.colorBy?.() === 'category')
          .map((s) => s.key()),
      ),
  );

  /** The series' keys, once each, in the plot's order. */
  readonly keys = computed(() => [
    ...new Set(this.series().map((series) => series.key())),
  ]);
}
