import type { Cell, Grid } from './grid';

export interface DotMapPlace {
  /** Latitude, from -90 to 90 */
  lat: number;
  /** Longitude, from -180 to 180 */
  lng: number;
}

export interface ArcGeometry {
  /** Data of the path, in cells */
  path: string;
  start: Cell;
  control: Cell;
  end: Cell;
  /** Length of the straight line between the two places, in cells */
  length: number;
  /**
   * Where the arc is drawn, a turn of the earth away or not: twice when it leaves the map on one side
   * and comes back on the other, never when no part of it is in view
   */
  shifts: number[];
}

const round = (value: number) => Number(value.toFixed(2));

/** The least and the most of a quadratic curve along one axis. */
function extent(start: number, control: number, end: number) {
  const top = (start - control) / (start - 2 * control + end);
  const values = [start, end];
  if (top > 0 && top < 1) {
    values.push((1 - top) ** 2 * start + 2 * top * (1 - top) * control + top ** 2 * end);
  }
  return [Math.min(...values), Math.max(...values)];
}

/** A quadratic curve bent to the upper side of the straight line, by the shorter way round the earth. */
export function getArc(
  grid: Grid,
  from: DotMapPlace,
  to: DotMapPlace,
  curvature: number
): ArcGeometry {
  const [ax, ay] = grid.project(from.lat, from.lng);
  const [toX, by] = grid.project(to.lat, to.lng);
  let bx = toX;
  if (bx - ax > grid.turn / 2) {
    bx -= grid.turn;
  } else if (ax - bx > grid.turn / 2) {
    bx += grid.turn;
  }

  const dx = bx - ax;
  const dy = by - ay;
  const length = Math.hypot(dx, dy);
  // The normal that points up.
  const side = dx < 0 || (dx === 0 && dy < 0) ? -1 : 1;
  const bend = curvature * side;
  // Held down so that the top of the curve stays inside the map, when both its ends are.
  const middle = (ay + by) / 2;
  const highest = Math.min(ay, by) < 0 ? -Infinity : 1.5 - middle;
  const control: Cell = [(ax + bx) / 2 + dy * bend, Math.max(middle - dx * bend, highest)];

  // The curve itself decides, not its two ends: it may bulge over the edge, or only pass by.
  const [left, right] = extent(ax, control[0], bx);
  const [top, bottom] = extent(ay, control[1], by);
  const shifts = [0, -grid.turn, grid.turn].filter(
    (shift) => right + shift >= 0 && left + shift <= grid.cols && bottom >= 0 && top <= grid.rows
  );

  return {
    path: `M${round(ax)} ${round(ay)}Q${round(control[0])} ${round(control[1])} ${round(bx)} ${round(by)}`,
    start: [ax, ay],
    control,
    end: [bx, by],
    length,
    shifts,
  };
}

const STEPS = 40;

/** Points along an arc, in cells, wherever it is drawn. */
export function arcPoints({ start, control, end, shifts }: ArcGeometry): Cell[] {
  return shifts.flatMap((shift) =>
    Array.from({ length: STEPS + 1 }, (_, i): Cell => {
      const s = i / STEPS;
      const r = 1 - s;
      const at = (axis: 0 | 1) =>
        r * r * start[axis] + 2 * r * s * control[axis] + s * s * end[axis];
      return [shift + at(0), at(1)];
    })
  );
}
