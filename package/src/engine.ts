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
  /** Something on it moves */
  moving: boolean;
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

/** An arc, as it tells the engine */
interface Arc {
  element: Element | null;
  points: Cell[];
  moving: boolean;
  /** Milliseconds it waits before it draws itself */
  delay: number;
  /** When that wait began */
  since?: number;
}

/** A pause this close to the start, in milliseconds, comes before anyone has seen it move. */
const AT_ONCE = 100;

/** The item under the pointer, or the one with the focus */
interface Held {
  id: string;
  /** Where the pointer came in, in cells */
  from?: Cell;
  /** Escape has closed its tooltip */
  closed?: boolean;
}

const saysNothing = (body: React.ReactNode) =>
  body === undefined || body === null || body === '' || typeof body === 'boolean';

/**
 * What a map does after it is rendered: it measures, places the labels, plays and pauses, and knows
 * the item that is lit. It writes on the elements, or tells the one item that changes, so that nothing
 * here renders the map again.
 */
export class DotMapEngine {
  /** The one item that Tab reaches */
  tabStop: string | null = null;
  tip: Tip | null = null;

  private pointed: Held | null = null;
  private focus: Held | null = null;
  /** Which of the two came last: that one is lit */
  private byFocus = false;
  /** What the controller lights: the code of a region or the label of a marker */
  private highlighted: string | null = null;

  private listeners = new Set<() => void>();
  private items = new Map<string, Item>();
  private arcs = new Map<string, Arc>();
  /** The items as they were in the page at the last render of the map */
  private order = '';
  private stage: HTMLElement | null = null;
  private grid: Grid | null = null;
  private seen = false;
  private paused = false;
  private scheduled = false;
  private resize: ResizeObserver | null = null;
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

  /** After each render of an item. One that is only lit, or says something else, moves nothing on the map. */
  setItem(id: string, item: Item) {
    const before = this.items.get(id);
    this.items.set(id, item);
    if (before?.dot !== item.dot || before?.label !== item.label) {
      this.unwatch(before);
      this.watch(item);
    }
    if (
      before?.element !== item.element ||
      before.reachable !== item.reachable ||
      before.moving !== item.moving ||
      before.label !== item.label ||
      before.at?.[0] !== item.at?.[0] ||
      before.at?.[1] !== item.at?.[1]
    ) {
      this.schedule();
    }
    if (
      before?.code !== item.code ||
      before?.tip?.title !== item.tip?.title ||
      before?.tip?.body !== item.tip?.body
    ) {
      this.updateTip();
    }
  }

  setArc(id: string, arc: Omit<Arc, 'since'>) {
    const before = this.arcs.get(id);
    this.arcs.set(id, { ...arc, since: before?.moving ? before.since : undefined });
    this.schedule();
  }

  remove(id: string) {
    this.unwatch(this.items.get(id));
    this.items.delete(id);
    this.arcs.delete(id);
    this.leave(id);
    this.blurred(id);
    this.schedule();
  }

  /** The size of a label changes with its text, its font and the page: the places follow. */
  private watch(item: Item) {
    [item.dot, item.label].forEach((node) => node && this.resize?.observe(node));
  }

  private unwatch(item?: Item) {
    [item?.dot, item?.label].forEach((node) => node && this.resize?.unobserve(node));
  }

  /** Many items change at once: one update after them all, before the browser paints. */
  private schedule() {
    if (!this.scheduled) {
      this.scheduled = true;
      queueMicrotask(() => this.flush());
    }
  }

  private flush() {
    if (this.scheduled && this.stage) {
      this.scheduled = false;
      this.updateTabStop();
      this.layout();
      this.updateTip();
      this.gate();
    }
  }

  /** After each render of the map, when its items may have changed places. */
  sync(grid: Grid) {
    const order = this.ordered(() => true)
      .map(([id]) => id)
      .join();
    if (this.grid !== grid || this.order !== order) {
      if (this.grid !== grid && this.pointed) {
        this.pointed.from = undefined; // a place on the map as it was
      }
      this.grid = grid;
      this.order = order;
      this.scheduled = true;
    }
    this.flush();
  }

  /** The items in the order of the page, regions before markers as the drawing has them. */
  private ordered(keep: (item: Item) => boolean) {
    return [...this.items.entries()]
      .filter(([, item]) => keep(item))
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

    const resize = new ResizeObserver(() => {
      this.layout();
      this.updateTip();
    });
    resize.observe(stage);
    this.resize = resize;
    this.items.forEach((item) => this.watch(item));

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

    return () => {
      resize.disconnect();
      sight?.disconnect();
      this.stopTouch?.();
      this.resize = null;
      this.stage = null;
    };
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
    const markers = this.ordered((item) => item.kind === 'marker').map(
      ([, { at, dot, label, element }]) => ({
        element: element as HTMLElement,
        label,
        x: at![0] * pixel,
        y: at![1] * pixel,
        reach: Math.max(dot?.offsetWidth ?? 0, dot?.offsetHeight ?? 0) / 2,
        width: label?.offsetWidth ?? 0,
        height: label?.offsetHeight ?? 0,
      })
    );
    const arcs = markers.some((marker) => marker.width)
      ? [...this.arcs.values()].flatMap(({ points }) =>
          points.map(([x, y]): Cell => [x * pixel, y * pixel])
        )
      : [];
    const places = placeLabels(markers, width, stage.clientHeight, arcs);

    markers.forEach(({ element, label, reach }, index) => {
      element.style.setProperty('--dot-map-reach', `${reach}px`);
      const place = places[index];
      if (label && place) {
        label.dataset.side = place.side;
        label.style.setProperty('--label-x', `${place.x}px`);
        label.style.setProperty('--label-y', `${place.y}px`);
      } else if (label) {
        delete label.dataset.side;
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
    const runs = this.seen && !this.paused;
    if (runs) {
      stage.dataset.started = 'true';
    }
    const now = performance.now();
    this.arcs.forEach((arc) => {
      if (runs && arc.moving) {
        arc.since ??= now;
      } else if (this.paused && now - (arc.since ?? now) < arc.delay + AT_ONCE) {
        arc.since = undefined;
      }
      // Paused before it ever moved: it is there, complete.
      arc.element?.toggleAttribute(
        'data-still',
        this.paused && arc.moving && arc.since === undefined
      );
    });
    stage.toggleAttribute('data-paused', !runs);
    // The layer of what moves is kept only while something does.
    const moves = [...this.items.values(), ...this.arcs.values()].some(({ moving }) => moving);
    stage.toggleAttribute('data-playing', runs && moves);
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
      this.arcs.forEach((arc) => {
        arc.since = undefined;
      });
      void this.stage.offsetWidth; // the animations end here, and start again below
    }
    this.play();
  };

  /* ---- the item that is lit ---- */

  /** The last of the two to come, and the other when that one goes. */
  private get held() {
    return this.byFocus ? (this.focus ?? this.pointed) : (this.pointed ?? this.focus);
  }

  highlight = (key: string | null) => {
    this.highlighted = key;
    this.notify();
  };

  /** `name` is the code of a region, in capitals, or the label of a marker. */
  isActive(id: string, kind: Item['kind'], name: string) {
    const key = kind === 'region' ? this.highlighted?.toUpperCase() : this.highlighted;
    return this.held?.id === id || key === name;
  }

  enter(id: string, pointer: { clientX: number; clientY: number }) {
    this.pointed = { id, from: this.cellAt(pointer) };
    this.byFocus = false;
    document.addEventListener('keydown', this.onEscape);
    this.updateTip();
    this.notify();
  }

  leave(id: string) {
    if (this.pointed?.id === id) {
      this.pointed = null;
      document.removeEventListener('keydown', this.onEscape);
      this.updateTip();
      this.notify();
    }
  }

  /** The focus comes on an item. `visible` when it is the keyboard's, and lights it. */
  focused(id: string, visible: boolean) {
    this.touched = true;
    this.setTabStop(id);
    if (visible) {
      this.focus = { id };
      this.byFocus = true;
      this.updateTip();
      this.notify();
    }
  }

  blurred(id: string) {
    if (this.focus?.id === id) {
      this.focus = null;
      this.updateTip();
      this.notify();
    }
  }

  /** With the pointer on the map the focus may be anywhere on the page. */
  private onEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && !event.defaultPrevented) {
      this.closeTip();
    }
  };

  closeTip() {
    [this.pointed, this.focus].forEach((held) => held && (held.closed = true));
    this.updateTip();
  }

  private updateTip() {
    const { held, tip } = this;
    const item = held && !held.closed ? this.items.get(held.id) : undefined;
    const point = item?.tip && this.point(item, held!.from);
    // A label on the map already says the name.
    const said = item?.label?.dataset.side && saysNothing(item.tip?.body);
    const next = item?.tip && point && !said ? { id: held!.id, ...point, ...item.tip } : null;
    if (
      tip?.id !== next?.id ||
      tip?.x !== next?.x ||
      tip?.y !== next?.y ||
      tip?.title !== next?.title ||
      tip?.body !== next?.body
    ) {
      this.tip = next;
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

  private cellAt({ clientX, clientY }: { clientX: number; clientY: number }): Cell | undefined {
    const box = this.stage?.getBoundingClientRect();
    if (!box?.width || !this.grid) {
      return undefined;
    }
    const cell = box.width / this.grid.cols;
    return [(clientX - box.left) / cell, (clientY - box.top) / cell];
  }

  /** Where the tooltip of an item points, in percent of the map. */
  private point(item: Item, from?: Cell) {
    const { stage, grid } = this;
    if (!stage || !grid) {
      return null;
    }
    if (item.at) {
      const height = stage.clientHeight;
      const reach = height && item.dot ? item.dot.offsetHeight / 2 / height : 0;
      return { x: (item.at[0] / grid.cols) * 100, y: (item.at[1] / grid.rows - reach) * 100 };
    }

    const cells = grid.cells(item.code!);
    if (!cells.length) {
      return null; // the view has changed, and the region is about to leave
    }
    // The dot of the country the pointer came in by, or the highest one over its middle.
    const middle = grid.middle(item.code!)![0] - 0.5;
    const score = (cell: Cell) =>
      from
        ? Math.hypot(cell[0] + 0.5 - from[0], cell[1] + 0.5 - from[1])
        : Math.round(Math.abs(cell[0] - middle)) * grid.rows + cell[1];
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
      this.setTabStop(this.ordered((item) => item.reachable)[0]?.[0] ?? null);
    }
  }

  /** Moves the focus from an item: -1 and 1 to the ones beside it, round the ends. */
  move(id: string, to: -1 | 1 | 'first' | 'last') {
    const items = this.ordered((item) => item.reachable);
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
