import type { Cell } from './grid';

export type LabelSide =
  | 'right'
  | 'left'
  | 'top'
  | 'bottom'
  | 'top-right'
  | 'bottom-right'
  | 'top-left'
  | 'bottom-left';

/** A marker, in pixels */
export interface LabelTarget {
  x: number;
  y: number;
  /** Half the size of what the marker shows */
  reach: number;
  /** Size of its label, 0 when it has none */
  width: number;
  height: number;
}

/** Where a label goes: the side, and its upper left corner from the middle of the marker, in pixels */
export interface LabelPlace {
  side: LabelSide;
  x: number;
  y: number;
}

type Box = [left: number, top: number, right: number, bottom: number];

/** Space between a marker and its label */
const GAP = 4;
const DIAGONAL = 0.7;

/** Where the label goes from the middle of its marker: a side is -1, 0 or 1 across and down. */
const SIDES: [side: LabelSide, across: number, down: number][] = [
  ['right', 1, 0],
  ['left', -1, 0],
  ['top', 0, -1],
  ['bottom', 0, 1],
  ['top-right', 1, -1],
  ['bottom-right', 1, 1],
  ['top-left', -1, -1],
  ['bottom-left', -1, 1],
];

const touch = (a: Box, b: Box) =>
  a[0] < b[2] + 2 && a[2] > b[0] - 2 && a[1] < b[3] + 1 && a[3] > b[1] - 1;

function countInside(points: Cell[], [left, top, right, bottom]: Box) {
  let count = 0;
  for (const [x, y] of points) {
    if (x > left - 2 && x < right + 2 && y > top - 1 && y < bottom + 1) {
      count += 1;
    }
  }
  return count;
}

/**
 * A place for each label, or `null` when none is free. The order of the markers is the priority. Of the
 * free sides, the one that covers the least of the arcs wins, and the first among equals.
 */
export function placeLabels(
  markers: LabelTarget[],
  width: number,
  height: number,
  arcs: Cell[]
): (LabelPlace | null)[] {
  const dots = markers.map(({ x, y, reach }): Box => [x - reach, y - reach, x + reach, y + reach]);
  const placed: Box[] = [];

  return markers.map((marker, index) => {
    if (!marker.width) {
      return null;
    }
    let best: { side: LabelSide; box: Box } | null = null;
    let fewest = Infinity;
    for (const [side, across, down] of SIDES) {
      const away = (marker.reach + GAP) * (across && down ? DIAGONAL : 1);
      const left = marker.x + across * away + ((across - 1) / 2) * marker.width;
      const top = marker.y + down * away + ((down - 1) / 2) * marker.height;
      const box: Box = [left, top, left + marker.width, top + marker.height];
      const outside = left < 0 || top < 0 || box[2] > width || box[3] > height;
      if (
        outside ||
        placed.some((other) => touch(other, box)) ||
        dots.some((other, i) => i !== index && touch(other, box))
      ) {
        continue;
      }
      const crossed = countInside(arcs, box);
      if (crossed < fewest) {
        fewest = crossed;
        best = { side, box };
      }
      if (!crossed) {
        break;
      }
    }
    if (!best) {
      return null;
    }
    placed.push(best.box);
    return { side: best.side, x: best.box[0] - marker.x, y: best.box[1] - marker.y };
  });
}
