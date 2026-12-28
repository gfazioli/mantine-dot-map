import type { Cell, Grid } from './grid';
import { placeLabels } from './labels';

/** What the tooltip says about a region or a marker */
export interface TipContent {
  title: React.ReactNode;
  body: React.ReactNode;
}

export interface Tip extends TipContent {
  id: string;
  /** Where it points, in percent of the map */
  x: number;
  y: number;
}

/** A region or a marker, as it tells the engine after each of its renders */
export interface Item {
  kind: 'region' | 'marker';
  element: Element;
  /** Tab and the arrows reach it */
  reachable: boolean;
  /** `null` when it opens no tooltip */
  tip: TipContent | null;
  /** The country of a region */
  code?: string;
  /** The place of a marker, in cells */
  at?: Cell;
  /** What a marker shows, and its label */
  dot?: HTMLElement | null;
  label?: HTMLElement | null;
}

interface Active {
  /** The item under the pointer or with the focus */
  hovered: string | null;
  /** What the controller lights: the code of a region or the label of a marker */
  highlighted: string | null;
}

/**
 * What a map does after it is rendered: it measures, places the labels, plays and pauses, and knows
 * the item that is lit. It writes on the elements, or tells the one item that changes, so that nothing
 * here renders the map again.
 */
export class DotMapEngine {
  active: Active = { hovered: null, highlighted: null };
  /** The one item that Tab reaches */
  tabStop: string | null = null;
  tip: Tip | null = null;

  private listeners = new Set<() => void>();
  private items = new Map<string, Item>();
  private arcs = new Map<string, Cell[]>();
  private moving = new Set<string>();
  private stage: HTMLElement | null = null;
  private grid: Grid | null = null;
  private seen = false;
  private paused = false;
  private scheduled = false;
  private reduced: MediaQueryList | null = null;
  private stopTouch: (() => void) | null = null;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private notify() {
    this.listeners.forEach((listener) => listener());
  }

  /* ---- what is on the map ---- */

  setItem(id: string, item: Item, moving: boolean) {
    this.items.set(id, item);
    this.setMoving(id, moving);
    if (this.tip?.id === id) {
      this.tip = item.tip && { ...this.tip, ...item.tip };
      this.notify();
    }
  }

  setArc(id: string, points: Cell[], moving: boolean) {
    this.arcs.set(id, points);
    this.setMoving(id, moving);
  }

  private setMoving(id: string, moving: boolean) {
    if (moving) {
      this.moving.add(id);
    } else {
      this.moving.delete(id);
    }
    this.schedule();
  }

  remove(id: string) {
    this.items.delete(id);
    this.arcs.delete(id);
    if (this.active.hovered === id) {
      this.leave(id);
    }
    this.setMoving(id, false);
  }

  /** Many items change at once: one update after them all, before the browser paints. */
  private schedule() {
    if (!this.scheduled) {
      this.scheduled = true;
      queueMicrotask(() => this.flush());
    }
  }

  flush() {
    if (this.scheduled && this.stage) {
      this.scheduled = false;
      this.updateTabStop();
      this.layout();
      this.gate();
    }
  }

  /** The items in the order of the page, regions before markers as the drawing has them. */
  private ordered(kind?: Item['kind']) {
    return [...this.items.entries()]
      .filter(([, item]) => (kind ? item.kind === kind : item.reachable))
      .sort(([, a], [, b]) => {
        if (a.kind !== b.kind) {
          return a.kind === 'region' ? -1 : 1;
        }
        const position = a.element.compareDocumentPosition(b.element);
        return position & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      });
  }

  /* ---- on screen ---- */

  attach(stage: HTMLElement) {
    this.stage = stage;
    this.scheduled = true;

    const resize = new ResizeObserver(() => this.layout());
    resize.observe(stage);

    let sight: IntersectionObserver | undefined;
    if (typeof IntersectionObserver === 'undefined') {
      this.seen = true;
    } else {
      sight = new IntersectionObserver(
        (entries) => {
          this.seen = entries[entries.length - 1].isIntersecting;
          this.gate();
        },
        { threshold: 0.15 }
      );
      sight.observe(stage);
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.reduced = reduced;
    reduced.addEventListener('change', this.gate);

    // A label is measured again with the font it is drawn in.
    document.fonts?.ready.then(() => this.layout());

    return () => {
      resize.disconnect();
      sight?.disconnect();
      reduced.removeEventListener('change', this.gate);
      this.stopTouch?.();
      this.stage = null;
    };
  }

  setGrid(grid: Grid) {
    if (this.grid !== grid) {
      this.grid = grid;
      this.scheduled = true;
    }
  }

  private layout() {
    const { stage, grid } = this;
    const width = stage?.clientWidth;
    if (!stage || !grid || !width) {
      return;
    }
    const pixel = width / grid.cols;
    stage.style.setProperty('--dot-map-px', `${(1 / pixel).toFixed(4)}px`);

    // Read everything first and write after: one layout of the page, whatever the markers.
    const markers = this.ordered('marker').map(([, { at, dot, label, element }]) => ({
      element: element as HTMLElement,
      label,
      x: at![0] * pixel,
      y: at![1] * pixel,
      reach: Math.max(dot?.offsetWidth ?? 0, dot?.offsetHeight ?? 0) / 2,
      width: label?.offsetWidth ?? 0,
      height: label?.offsetHeight ?? 0,
    }));
    const arcs = markers.some((marker) => marker.width)
      ? [...this.arcs.values()].flat().map(([x, y]): Cell => [x * pixel, y * pixel])
      : [];
    const sides = placeLabels(markers, width, stage.clientHeight, arcs);

    markers.forEach(({ element, label, reach }, index) => {
      const side = sides[index];
      element.style.setProperty('--dot-map-reach', `${reach}px`);
      if (label) {
        if (side) {
          label.dataset.side = side;
        } else {
          delete label.dataset.side;
        }
      }
    });
  }

  /* ---- motion ---- */

  get playing() {
    return !this.paused;
  }

  private gate = () => {
    const { stage } = this;
    if (!stage) {
      return;
    }
    const still = Boolean(this.reduced?.matches);
    if (this.seen && !still) {
      stage.dataset.started = 'true';
    }
    const runs = this.seen && !this.paused;
    stage.toggleAttribute('data-paused', !runs);
    // The layer of what moves is kept only while something does.
    stage.toggleAttribute('data-playing', runs && !still && this.moving.size > 0);
  };

  play = () => {
    this.paused = false;
    this.gate();
  };

  pause = () => {
    this.paused = true;
    this.gate();
  };

  replay = () => {
    if (this.stage) {
      delete this.stage.dataset.started;
      void this.stage.offsetWidth; // the animations end here, and start again below
    }
    this.play();
  };

  /* ---- the item that is lit ---- */

  highlight = (key: string | null) => {
    this.active = { ...this.active, highlighted: key };
    this.notify();
  };

  isActive(id: string, key: string) {
    return this.active.hovered === id || this.active.highlighted === key;
  }

  /** The pointer, or the focus, comes on an item. */
  enter(id: string, pointer?: { clientX: number; clientY: number }) {
    this.active = { ...this.active, hovered: id };
    const item = this.items.get(id);
    const point = item?.tip && this.point(item, pointer);
    // A label on the map already says the name.
    const said = item?.label?.dataset.side && !item.tip?.body;
    this.tip = item?.tip && point && !said ? { id, ...point, ...item.tip } : null;
    this.notify();
  }

  leave(id: string) {
    if (this.active.hovered === id) {
      this.active = { ...this.active, hovered: null };
      this.tip = null;
      this.notify();
    }
  }

  closeTip() {
    if (this.tip) {
      this.tip = null;
      this.notify();
    }
  }

  /** A tap lights an item until the next one, somewhere else. */
  tap(id: string, element: Element, pointer: { clientX: number; clientY: number }) {
    this.stopTouch?.();
    this.enter(id, pointer);
    const outside = (event: PointerEvent) => {
      if (!event.composedPath().includes(element)) {
        this.stopTouch?.();
        this.leave(id);
      }
    };
    document.addEventListener('pointerdown', outside, true);
    this.stopTouch = () => {
      document.removeEventListener('pointerdown', outside, true);
      this.stopTouch = null;
    };
  }

  /** Where the tooltip of an item points, in percent of the map. */
  private point(item: Item, pointer?: { clientX: number; clientY: number }) {
    const { stage, grid } = this;
    if (!stage || !grid) {
      return null;
    }
    const box = stage.getBoundingClientRect();
    if (item.at) {
      const top = item.dot?.getBoundingClientRect().top;
      return {
        x: (item.at[0] / grid.cols) * 100,
        y: box.height && top !== undefined ? ((top - box.top) / box.height) * 100 : 0,
      };
    }

    const cells = grid.cells(item.code!);
    let score: (cell: Cell) => number;
    if (pointer && box.width) {
      // The dot of the country the pointer came in by.
      const x = ((pointer.clientX - box.left) / box.width) * grid.cols - 0.5;
      const y = ((pointer.clientY - box.top) / box.width) * grid.cols - 0.5;
      score = (cell) => Math.hypot(cell[0] - x, cell[1] - y);
    } else {
      // The highest dot over the middle of the country.
      const x = grid.middle(item.code!)![0] - 0.5;
      score = (cell) => Math.round(Math.abs(cell[0] - x)) * grid.rows + cell[1];
    }
    const [x, y] = cells.reduce((best, cell) => (score(cell) < score(best) ? cell : best));
    return { x: ((x + 0.5) / grid.cols) * 100, y: (y / grid.rows) * 100 };
  }

  /* ---- the keyboard ---- */

  private setTabStop(id: string | null) {
    if (this.tabStop !== id) {
      this.tabStop = id;
      this.notify();
    }
  }

  private touched = false;

  private updateTabStop() {
    const current = this.tabStop === null ? undefined : this.items.get(this.tabStop);
    if (!this.touched || !current?.reachable) {
      this.touched = false;
      this.setTabStop(this.ordered()[0]?.[0] ?? null);
    }
  }

  focused(id: string) {
    this.touched = true;
    this.setTabStop(id);
  }

  /** Moves the focus from an item: -1 and 1 to the ones beside it, round the ends. */
  move(id: string, to: -1 | 1 | 'first' | 'last') {
    const items = this.ordered();
    const from = items.findIndex(([other]) => other === id);
    const index =
      to === 'first'
        ? 0
        : to === 'last'
          ? items.length - 1
          : (from + to + items.length) % items.length;
    // The page stays where it is: the map is one thing, and it is on screen.
    (items[index][1].element as HTMLElement).focus({ preventScroll: true });
  }
}
