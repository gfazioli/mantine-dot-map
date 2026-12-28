import { arcPoints, getArc } from './arc';
import { getGrid, isCountry, VIEWS, type DotMapViewName } from './grid';
import { placeLabels, type LabelTarget } from './labels';

const world = getGrid('world', 'equirectangular', 144);
const at = (lat: number, lng: number) => {
  const [x, y] = world.project(lat, lng);
  return [Math.floor(x), Math.floor(y)];
};
const dots = (path: string) => path.split('M').length - 1;

describe('grid', () => {
  it('draws the world of the design', () => {
    expect([world.cols, world.rows]).toEqual([144, 54]);
    expect(dots(world.path('circle'))).toBe(2426);
  });

  it.each([
    ['IT', 42.5, 13],
    ['BR', -10, -52],
    ['AU', -25, 134],
    ['US', 40, -100],
    ['RU', 65, 100],
  ])('puts %s in its place', (code, lat, lng) => {
    expect(world.cells(code)).toContainEqual(at(lat, lng));
  });

  it('gives a dot to every country in view, at any density', () => {
    [84, 96, 144, 200].forEach((density) => {
      const grid = getGrid('world', 'equirectangular', density);
      ['AT', 'NL', 'IL', 'CU', 'SG', 'MT', 'LU', 'XK', 'QA', 'GF', 'RE', 'GI', 'IT', 'DE'].forEach(
        (code) =>
          expect([density, code, grid.cells(code).length > 0]).toEqual([density, code, true])
      );
    });
  });

  it('gives each dot to one country, and leaves the others where they are', () => {
    const owners = new Map<string, string>();
    ['AT', 'DE', 'CH', 'IT', 'SI', 'HR', 'CZ', 'SK', 'HU', 'NL', 'BE', 'LU', 'FR'].forEach((code) =>
      world.cells(code).forEach((cell) => {
        expect(owners.get(String(cell))).toBeUndefined();
        owners.set(String(cell), code);
      })
    );
    const [x, y] = world.project(47.5, 14.1);
    const [[ax, ay]] = world.cells('AT');
    expect(Math.hypot(ax + 0.5 - x, ay + 0.5 - y)).toBeLessThan(1.5);
  });

  it('gives Crimea to Ukraine, and their own code to the lands that have one', () => {
    const crimea = getGrid({ west: 32, south: 44, east: 37, north: 46.5 }, 'equirectangular', 10);
    const [x, y] = crimea.project(45.2, 34.3);
    const cell = [Math.floor(x), Math.floor(y)];
    expect(crimea.cells('UA')).toContainEqual(cell);
    expect(crimea.cells('RU')).not.toContainEqual(cell);

    const [gx, gy] = getGrid('south-america', 'equirectangular', 100).project(4, -53);
    expect(getGrid('south-america', 'equirectangular', 100).cells('GF')).toContainEqual([
      Math.floor(gx),
      Math.floor(gy),
    ]);
    expect(isCountry('XK')).toBe(true);
    expect(isCountry('')).toBe(false);
    expect(isCountry('AQ')).toBe(false);
  });

  it('is true to scale in the middle of a continent', () => {
    const { cols, rows } = getGrid('europe', 'equirectangular', 140);
    expect(cols / rows).toBeCloseTo(1.15, 1);
  });

  it.each(Object.keys(VIEWS) as DotMapViewName[])('draws %s in both projections', (view) => {
    (['equirectangular', 'mercator'] as const).forEach((projection) => {
      expect(dots(getGrid(view, projection, 96).path('circle'))).toBeGreaterThan(400);
    });
  });

  it('never has a dot finer than the data', () => {
    const box = { west: 6, south: 36, east: 19, north: 47.5 };
    expect(getGrid(box, 'equirectangular', 500).cols).toBe(26);
    expect(getGrid('world', 'equirectangular', 0).cols).toBe(8);
    expect(getGrid('world', 'equirectangular', NaN).cols).toBe(8);
  });

  it('reads a box over the date line, however it is written', () => {
    const box = { west: 170, south: -20, north: -10 };
    const a = getGrid({ ...box, east: 190 }, 'equirectangular', 40);
    const b = getGrid({ ...box, east: -170 }, 'equirectangular', 40);
    expect(b).toBe(a);
    expect(a.cells('FJ').length).toBeGreaterThan(0);
  });

  it('is made once for the maps that share it', () => {
    expect(getGrid('world', 'equirectangular', 144)).toBe(world);
  });
});

describe('arc', () => {
  const tokyo = { lat: 35.68, lng: 139.69 };
  const milan = { lat: 45.46, lng: 9.19 };
  const sanFrancisco = { lat: 37.77, lng: -122.42 };

  it('crosses the date line when that is the shorter way, and comes back on the other side', () => {
    const arc = getArc(world, tokyo, sanFrancisco, 0.3);
    expect(arc.shifts).toEqual([0, -144]);
    expect(arc.length).toBeLessThan(72);
    expect(arc.end[0] - 144).toBeCloseTo(world.project(37.77, -122.42)[0], 5);
    expect(getArc(world, sanFrancisco, tokyo, 0.3).shifts).toEqual([0, 144]);
    expect(getArc(world, milan, tokyo, 0.3).shifts).toEqual([0]);
  });

  it('bends up whichever way it goes, and stays in the map', () => {
    [
      [milan, tokyo],
      [tokyo, milan],
      [
        { lat: 78, lng: 15 },
        { lat: 70, lng: -150 },
      ],
    ].forEach(([from, to]) => {
      const arc = getArc(world, from, to, 0.3);
      expect(arc.control[1]).toBeLessThanOrEqual((arc.start[1] + arc.end[1]) / 2 + 0.01);
      expect(Math.min(...arcPoints(arc).map(([, y]) => y))).toBeGreaterThan(0);
    });
  });

  it('survives an arc from a place to itself', () => {
    expect(getArc(world, milan, milan, 0.3).path).not.toMatch(/NaN/);
  });
});

describe('labels', () => {
  const marker = (x: number, y: number, width = 40): LabelTarget => ({
    x,
    y,
    reach: 5,
    width,
    height: 16,
  });

  const sides = (...args: Parameters<typeof placeLabels>) =>
    placeLabels(...args).map((place) => place?.side ?? null);

  it('prefers the right, and turns where the map ends', () => {
    expect(sides([marker(50, 50)], 200, 100, [])).toEqual(['right']);
    expect(sides([marker(190, 50)], 200, 100, [])).toEqual(['left']);
  });

  it('leaves the first choice to the first marker, and hides a label with no room', () => {
    expect(sides([marker(50, 50), marker(62, 50)], 200, 100, [])[1]).toBe('right');
    expect(sides([marker(20, 10), marker(20, 10)], 40, 20, [])).toEqual([null, null]);
  });

  it('keeps off the arcs when it can', () => {
    const line = Array.from({ length: 40 }, (_, i): [number, number] => [50 + i, 50]);
    expect(sides([marker(50, 50)], 200, 100, line)).toEqual(['left']);
  });

  it('gives the corner it has tried', () => {
    expect(placeLabels([marker(50, 50)], 200, 100, [])).toEqual([{ side: 'right', x: 9, y: -8 }]);
    expect(placeLabels([marker(190, 50)], 200, 100, [])).toEqual([{ side: 'left', x: -49, y: -8 }]);
  });

  it('gives no side to a marker with no label', () => {
    expect(sides([marker(50, 50, 0)], 200, 100, [])).toEqual([null]);
  });
});
