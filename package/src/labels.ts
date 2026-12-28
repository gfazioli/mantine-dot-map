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

type Box = [left: number, top: number, right: number, bottom: number];

/** Space between a marker and its label, as in the style sheet */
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

/**
 * A side for each label, or `null` when none is free. The order of the markers is the priority. Of the
 * free sides, the one that covers the least of the arcs wins, and the first among equals.
 */
export function placeLabels(
  markers: LabelTarget[],
  width: number,
  height: number,
  arcs: Cell[]
): (LabelSide | null)[] {
  const dots = markers.map(({ x, y, reach }): Box => [x - reach, y - reach, x + reach, y + reach]);
  const placed: Box[] = [];

  return markers.map((marker, index) => {
    if (!marker.width) {
      return null;
    }
    let best: { side: LabelSide; box: Box; crossed: number } | null = null;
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
      const crossed = arcs.filter(([x, y]) => touch([x, y, x, y], box)).length;
      if (!best || crossed < best.crossed) {
        best = { side, box, crossed };
      }
    }
    if (best) {
      placed.push(best.box);
    }
    return best?.side ?? null;
  });
}
