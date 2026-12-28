import { MASK, MASK_NORTH, MASK_STEP, PLACES } from './land';

export interface DotMapBounds {
  /** Longitude of the left edge */
  west: number;
  /** Latitude of the lower edge */
  south: number;
  /** Longitude of the right edge. It may pass 180 */
  east: number;
  /** Latitude of the upper edge */
  north: number;
}

export type DotMapViewName =
  | 'world'
  | 'europe'
  | 'asia'
  | 'africa'
  | 'north-america'
  | 'south-america'
  | 'oceania';

export type DotMapView = DotMapViewName | DotMapBounds;
export type DotMapProjection = 'equirectangular' | 'mercator';
export type DotMapDotShape = 'circle' | 'square' | 'diamond';

/** A dot, or a point, in cells from the upper left corner */
export type Cell = readonly [x: number, y: number];

export interface Grid {
  cols: number;
  rows: number;
  /** Cells of a whole turn of the earth */
  turn: number;
  /** The map goes all the way round, so what leaves it on one side comes back on the other */
  round: boolean;
  /** Where a place falls, in cells. It may be outside the map */
  project: (lat: number, lng: number) => Cell;
  /** The dots of a country: none when it is out of view */
  cells: (code: string) => readonly Cell[];
  /** The middle of a country, in cells */
  middle: (code: string) => Cell | undefined;
  /** The dots of a country, or of all the land without a code, as the data of one path */
  path: (shape: DotMapDotShape, code?: string) => string;
}

/** The world starts at -170, so that Russia is whole. */
export const VIEWS: Record<DotMapViewName, DotMapBounds> = {
  world: { west: -170, south: -55, east: 190, north: 80 },
  europe: { west: -25, south: 34, east: 45, north: 71 },
  asia: { west: 25, south: -11, east: 150, north: 56 },
  africa: { west: -20, south: -36, east: 54, north: 38 },
  'north-america': { west: -170, south: 7, east: -50, north: 73 },
  'south-america': { west: -84, south: -56, east: -32, north: 14 },
  oceania: { west: 110, south: -48, east: 180, north: 2 },
};

const RAD = Math.PI / 180;

/** Latitude to height on the drawing and back, in degrees of longitude. `middle` is where the scale is true. */
const PROJECTIONS: Record<
  DotMapProjection,
  {
    height: (lat: number, middle: number) => number;
    latitude: (y: number, middle: number) => number;
  }
> = {
  equirectangular: {
    height: (lat, middle) => lat / Math.cos(middle * RAD),
    latitude: (y, middle) => y * Math.cos(middle * RAD),
  },
  mercator: {
    height: (lat) => Math.log(Math.tan(((90 + clamp(lat, -85, 85)) / 2) * RAD)) / RAD,
    latitude: (y) => (2 * Math.atan(Math.exp(y * RAD))) / RAD - 90,
  },
};

const places = PLACES.split(';').map((entry) => {
  const [lat, lng] = entry.slice(2).split(',').map(Number);
  return { code: entry.slice(0, 2), lat, lng };
});
const placeOf = new Map(places.slice(1).map((place) => [place.code, place]));

export const isCountry = (code: string) => placeOf.has(code);

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/**
 * The last digits of a sine, a logarithm or a hypotenuse change from one engine to another. Without them
 * the server and every browser draw the same map, also where two dots are equally near.
 */
const settle = (value: number) => Math.round(value * 1e6) / 1e6;

/** The longitude, by whole turns, in the 360 degrees that start at `west`. */
const wrap = (lng: number, west: number) => ((((lng - west) % 360) + 360) % 360) + west;

const MASK_COLS = 360 / MASK_STEP;
let mask: Uint8Array | undefined;

/** The land, unpacked the first time a map is drawn: a place in `places` plus one, 0 for the sea. */
function readMask() {
  if (!mask) {
    const rows = MASK.split(';');
    mask = new Uint8Array(rows.length * MASK_COLS);
    rows.forEach((row, y) => {
      const runs = row ? row.split(',') : [];
      let x = y * MASK_COLS;
      for (let i = 0; i < runs.length; i += 3) {
        x += parseInt(runs[i], 36);
        const end = x + parseInt(runs[i + 1], 36);
        mask!.fill(parseInt(runs[i + 2], 36) + 1, x, end);
        x = end;
      }
    });
  }
  return mask;
}

/** The country at a place: `''` for land with no country, `undefined` for the sea. */
function countryAt(lat: number, lng: number): string | undefined {
  const cells = readMask();
  const y = Math.floor((MASK_NORTH - lat) / MASK_STEP);
  const x = Math.floor((wrap(lng, -180) + 180) / MASK_STEP);
  return places[cells[y * MASK_COLS + x] - 1]?.code;
}

/** How far from its middle a country looks for a dot, in cells */
const REACH = 3;

/**
 * A country with no dot of its own takes the nearest one: the shortest distance first, and a country
 * that gives one away always keeps another. A dot in the sea belongs to nobody, so it is free.
 */
function claim(
  owner: (string | undefined)[],
  count: Map<string, number>,
  cols: number,
  rows: number,
  project: Grid['project']
) {
  const pairs: { distance: number; code: string; index: number }[] = [];
  const homeless = new Map<string, Cell>();

  placeOf.forEach(({ code, lat, lng }) => {
    if (count.has(code)) {
      return;
    }
    const [px, py] = project(lat, lng);
    if (px < 0 || py < 0 || px >= cols || py >= rows) {
      return;
    }
    homeless.set(code, [px - 0.5, py - 0.5]);
    for (let y = Math.max(0, Math.floor(py) - REACH); y < Math.min(rows, py + REACH); y++) {
      for (let x = Math.max(0, Math.floor(px) - REACH); x < Math.min(cols, px + REACH); x++) {
        const distance = settle(Math.hypot(x + 0.5 - px, y + 0.5 - py));
        if (distance <= REACH) {
          pairs.push({ distance, code, index: y * cols + x });
        }
      }
    }
  });

  const taken = new Set<number>();
  pairs
    .sort((a, b) => a.distance - b.distance || a.index - b.index || (a.code < b.code ? -1 : 1))
    .forEach(({ code, index }) => {
      const from = owner[index];
      if (!homeless.has(code) || taken.has(index) || (from && count.get(from)! < 2)) {
        return;
      }
      if (from) {
        count.set(from, count.get(from)! - 1);
      }
      owner[index] = code;
      taken.add(index);
      homeless.delete(code);
    });
  return homeless; // no dot was left for these: they are drawn off the grid
}

/** `h.01` and not `h0`: WebKit draws a zero-length line with square caps as a star. */
export function dotsPath(cells: readonly Cell[], shape: DotMapDotShape) {
  const dot = shape === 'diamond' ? 'l.01.01' : 'h.01';
  const at = (value: number) => Number((value + 0.5).toFixed(2));
  return cells.map(([x, y]) => `M${at(x)} ${at(y)}${dot}`).join('');
}

function createGrid(
  { west, south, east, north }: DotMapBounds,
  projection: DotMapProjection,
  density: number,
  middleLat: number
): Grid {
  const { height, latitude } = PROJECTIONS[projection];
  const span = east - west;
  const cols = density;
  const pitch = span / cols;
  const top = height(north, middleLat);
  const rows = Math.max(1, Math.round(settle((top - height(south, middleLat)) / pitch)));
  const turn = 360 / pitch;

  const project = (lat: number, lng: number): Cell => {
    let x = (wrap(lng, west) - west) / pitch;
    // Out of a map that does not go round, on the side it is nearer to.
    if (x > cols && turn - x < x - cols) {
      x -= turn;
    }
    return [settle(x), settle((top - height(lat, middleLat)) / pitch)];
  };

  const owner = new Array<string | undefined>(cols * rows);
  const count = new Map<string, number>();
  const land: Cell[] = [];
  for (let y = 0; y < rows; y++) {
    const lat = settle(latitude(top - (y + 0.5) * pitch, middleLat));
    for (let x = 0; x < cols; x++) {
      const code = countryAt(lat, west + (x + 0.5) * pitch);
      if (code !== undefined) {
        owner[y * cols + x] = code;
        land.push([x, y]);
        if (code) {
          count.set(code, (count.get(code) ?? 0) + 1);
        }
      }
    }
  }

  const cells = new Map<string, Cell[]>();
  claim(owner, count, cols, rows, project).forEach((cell, code) => cells.set(code, [cell]));
  owner.forEach((code, i) => {
    if (code) {
      const own = cells.get(code) ?? [];
      own.push([i % cols, Math.floor(i / cols)]);
      cells.set(code, own);
    }
  });

  const paths = new Map<string, string>();
  return {
    cols,
    rows,
    turn,
    round: span >= 360,
    project,
    cells: (code) => cells.get(code) ?? [],
    middle: (code) => {
      const place = placeOf.get(code);
      return place && project(place.lat, place.lng);
    },
    path: (shape, code) => {
      const key = `${shape}${code ?? ''}`;
      let path = paths.get(key);
      if (path === undefined) {
        path = dotsPath(code === undefined ? land : (cells.get(code) ?? []), shape);
        paths.set(key, path);
      }
      return path;
    },
  };
}

const grids = new Map<string, Grid>();
const MOST_GRIDS = 24;

/** The grid of a map. Maps with the same view, projection and density share one. */
export function getGrid(view: DotMapView, projection: DotMapProjection, density: number): Grid {
  const bounds = typeof view === 'string' ? VIEWS[view] : view;
  const north = clamp(bounds.north, -90, 90);
  const south = clamp(bounds.south, -90, north - 1);
  const { west } = bounds;
  // A box over the date line may be written 170, -170: it ends a turn later.
  const span =
    bounds.east > west ? Math.min(360, bounds.east - west) : wrap(bounds.east, west) - west;
  const east = west + (span || 360);
  // A dot is never finer than the data, and a map has a few at least.
  const cols = clamp(
    Math.round(density) || 0,
    8,
    Math.max(8, Math.floor((east - west) / MASK_STEP))
  );

  const key = [west, south, east, north, projection, cols].join();
  let grid = grids.get(key);
  if (!grid) {
    // The world keeps the plain map everybody knows, true at the equator; a part of it is true in its middle.
    const middle = east - west >= 360 ? 0 : (south + north) / 2;
    grid = createGrid({ west, south, east, north }, projection, cols, middle);
    if (grids.size >= MOST_GRIDS) {
      grids.delete(grids.keys().next().value!);
    }
    grids.set(key, grid);
  }
  return grid;
}
