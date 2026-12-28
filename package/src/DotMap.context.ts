import { createSafeContext, type GetStylesApi } from '@mantine/core';
import type { DotMapFactory } from './DotMap';
import type { DotMapEngine } from './engine';
import type { DotMapDotShape, Grid } from './grid';

export interface DotMapContextValue {
  getStyles: GetStylesApi<DotMapFactory>;
  engine: DotMapEngine;
  grid: Grid;
  dotShape: DotMapDotShape;
  withTooltip: boolean;
  /** Place of a value on the scale, from 0 to 1 */
  toScale: (value: number) => number;
  formatValue: (value: number) => string;
  /** Name of a country from its code */
  nameOf: (code: string) => string;
}

export const [DotMapProvider, useDotMapContext] = createSafeContext<DotMapContextValue>(
  'DotMap component was not found in tree'
);
