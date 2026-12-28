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
  /** Where the arc is drawn: twice when it leaves the map on one side and comes back on the other */
  shifts: number[];
}

const round = (value: number) => Number(value.toFixed(2));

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
  // Held down so that the top of the curve stays inside the map.
  const control: Cell = [
    (ax + bx) / 2 + dy * bend,
    Math.max((ay + by) / 2 - dx * bend, 1.5 - (ay + by) / 2),
  ];

  const shifts = [0];
  if (grid.round) {
    if (Math.min(ax, bx) < 0) {
      shifts.push(grid.turn);
    }
    if (Math.max(ax, bx) > grid.cols) {
      shifts.push(-grid.turn);
    }
  }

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
