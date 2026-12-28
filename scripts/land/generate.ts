/**
 * Writes `package/src/land.ts`: which country lies under every half degree of the world.
 * Run it with `yarn land`, about 20 seconds, only to change the data.
 *
 * Source: Natural Earth 1:50m, public domain, through `world-atlas`. What it changes:
 * - Crimea belongs to Ukraine, as in ISO 3166; Natural Earth gives it to Russia.
 * - Lands that Natural Earth draws with their state and that have an ISO code of their own answer to
 *   it: French Guiana, Guadeloupe, Martinique, Réunion, Mayotte, Svalbard, the Caribbean Netherlands.
 * - Kosovo answers to `XK`, the code in common use. Northern Cyprus, Somaliland, the Siachen
 *   Glacier and the Indian Ocean Territories have no code in the source: land without a country.
 */
import { geoArea, geoBounds, geoCentroid, geoContains } from 'd3-geo';
import type { Feature, FeatureCollection, MultiPolygon, Polygon } from 'geojson';
import iso from 'i18n-iso-countries';
import { feature } from 'topojson-client';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const STEP = 0.5;
const NORTH = 84;
const SOUTH = -60;

interface Shape {
  polygon: Polygon;
  bounds: [[number, number], [number, number]];
  area: number;
  center: [number, number];
}

const atlas = JSON.parse(
  fs.readFileSync(createRequire(__filename).resolve('world-atlas/countries-50m.json'), 'utf8')
);
const world = feature(atlas, atlas.objects.countries) as unknown as FeatureCollection<
  Polygon | MultiPolygon,
  { name: string }
>;

/** Lands with a code of their own, by where their polygon lies: west, south, east, north. */
const APART: [state: string, code: string, box: [number, number, number, number]][] = [
  ['RU', 'UA', [32, 44, 37, 46.5]],
  ['FR', 'GF', [-55, 2, -51, 6]],
  ['FR', 'MQ', [-61.3, 14.3, -60.7, 15]],
  ['FR', 'GP', [-62, 15.7, -60.9, 16.6]],
  ['FR', 'RE', [55, -22, 56, -20]],
  ['FR', 'YT', [44.8, -13.2, 45.5, -12.4]],
  ['NO', 'SJ', [-10, 70.8, -7, 71.3]],
  ['NO', 'SJ', [10, 74, 34, 81]],
  ['NL', 'BQ', [-69, 12, -62.5, 18]],
];

/**
 * Natural Earth gives Morocco most of Western Sahara, in one polygon with its own land. ISO 3166 has
 * a code for all of it, and the border between the two is this parallel.
 */
const SAHARA = { state: 'MA', code: 'EH', north: 27 + 40 / 60, middle: [24.2, -13.7] } as const;

/** Places that Natural Earth 1:50m does not draw: latitude and longitude. */
const POINTS: Record<string, readonly [number, number]> = {
  CC: [-12.17, 96.84],
  CX: [-10.49, 105.63],
  GI: [36.14, -5.35],
  TK: [-9.17, -171.82],
  TV: [-8.52, 179.2],
};

function codeOf(country: Feature<Polygon | MultiPolygon, { name: string }>) {
  if (country.properties.name === 'Kosovo') {
    return 'XK';
  }
  return country.id === undefined
    ? ''
    : (iso.numericToAlpha2(String(country.id).padStart(3, '0')) ?? '');
}

const shapes = new Map<string, Shape[]>();
world.features.forEach((country) => {
  const state = codeOf(country);
  const { geometry } = country;
  const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  polygons.forEach((coordinates) => {
    const polygon: Polygon = { type: 'Polygon', coordinates };
    const center = geoCentroid(polygon);
    const code =
      APART.find(
        ([owner, , [west, south, east, north]]) =>
          owner === state &&
          center[0] > west &&
          center[0] < east &&
          center[1] > south &&
          center[1] < north
      )?.[1] ?? state;
    const shape = { polygon, bounds: geoBounds(polygon), area: geoArea(polygon), center };
    shapes.set(code, [...(shapes.get(code) ?? []), shape]);
  });
});
shapes.delete('AQ');

APART.forEach(([state, code]) => {
  if (!shapes.has(code)) {
    throw new Error(`No polygon of ${state} was found for ${code}`);
  }
});

const codes = [...new Set([...shapes.keys(), ...Object.keys(POINTS)])].sort();

function countryAt(lng: number, near: [number, Shape[]][], lat: number) {
  const found = near.find(([, candidates]) =>
    candidates.some(({ polygon, bounds: [[west], [east]] }) => {
      const inside = west <= east ? lng >= west && lng <= east : lng >= west || lng <= east;
      return inside && geoContains(polygon, [lng, lat]);
    })
  );
  const country = found ? found[0] : -1;
  return codes[country] === SAHARA.state && lat < SAHARA.north
    ? codes.indexOf(SAHARA.code)
    : country;
}

const base36 = (value: number) => value.toString(36);
const rows: string[] = [];
const seen = new Set<number>();
let cells = 0;

for (let lat = NORTH - STEP / 2; lat > SOUTH; lat -= STEP) {
  const near = codes
    .map((code, index): [number, Shape[]] => [
      index,
      (shapes.get(code) ?? []).filter(({ bounds }) => lat >= bounds[0][1] && lat <= bounds[1][1]),
    ])
    .filter(([, candidates]) => candidates.length > 0);

  // Runs of one country: the empty cells before it, its cells, its place in the codes.
  const runs: string[] = [];
  let gap = 0;
  let run = 0;
  let current = -1;
  const close = () => {
    if (current >= 0) {
      runs.push(base36(gap), base36(run), base36(current));
      gap = 0;
    }
    run = 0;
  };
  for (let lng = -180 + STEP / 2; lng < 180; lng += STEP) {
    const country = countryAt(lng, near, lat);
    if (country !== current) {
      close();
      current = country;
    }
    if (country < 0) {
      gap += 1;
    } else {
      run += 1;
      cells += 1;
      seen.add(country);
    }
  }
  close();
  rows.push(runs.join(','));
}

const places = codes.map((code) => {
  const largest = (shapes.get(code) ?? []).toSorted((a, b) => b.area - a.area)[0];
  const [lat, lng] =
    code === SAHARA.code ? SAHARA.middle : (POINTS[code] ?? [largest.center[1], largest.center[0]]);
  return `${code}${code ? `${Number(lat.toFixed(1))},${Number(lng.toFixed(1))}` : ''}`;
});

const output = path.join(__dirname, '../../package/src/land.ts');
fs.writeFileSync(
  output,
  `// Written by scripts/land/generate.ts: change it there and run \`yarn land\`.
// Natural Earth 1:50m, public domain.

/** Degrees of one cell */
export const MASK_STEP = ${STEP};

/** Latitude of the upper edge of the first row; the first column starts at -180 */
export const MASK_NORTH = ${NORTH};

/** Every country with the latitude and longitude of its middle. The first is land with no country */
export const PLACES =
  '${places.join(';')}';

/** One row of cells after the other: empty cells, cells of a country, its place in PLACES, in base 36 */
export const MASK =
  '${rows.join(';')}';
`
);
// oxlint-disable-next-line no-console
console.log(`${cells} cells, ${codes.length - 1} countries, ${seen.size} of them with a cell`);
