import {
  getBaseValue,
  getSortedBreakpoints,
  InlineStyles,
  keys,
  rem,
  useMantineTheme,
  type StyleProp,
} from '@mantine/core';
import React from 'react';
import type { DotMapBaseProps } from './DotMap';

type DotMapDimensions = Pick<DotMapBaseProps, 'dotSize' | 'markerSize' | 'arcWidth'>;

const VARIABLES: Record<
  keyof DotMapDimensions,
  [string, (value: number | string) => string | undefined]
> = {
  dotSize: ['--dot-map-dot-size', String],
  markerSize: ['--dot-map-marker-size', rem],
  arcWidth: ['--dot-map-arc-width', String],
};

const DIMENSIONS = keys(VARIABLES);

interface DotMapMediaVariablesProps extends DotMapDimensions {
  selector: string;

  /** What an object with no `base` starts from */
  defaults: Record<keyof DotMapDimensions, number>;
}

/** The responsive props in a style sheet: an inline value would win over its media queries. */
export function DotMapMediaVariables({
  selector,
  defaults,
  ...dimensions
}: DotMapMediaVariablesProps) {
  const theme = useMantineTheme();

  const styles: Record<string, string | undefined> = {};
  const queries: Record<string, Record<string, string | undefined>> = {};

  DIMENSIONS.forEach((prop) => {
    const [variable, toCss] = VARIABLES[prop];
    const value = dimensions[prop] as StyleProp<number | string> | undefined;
    styles[variable] = toCss(getBaseValue(value) ?? defaults[prop]);

    if (typeof value === 'object' && value !== null) {
      keys(theme.breakpoints).forEach((breakpoint) => {
        const at = (value as Record<string, number | string | undefined>)[breakpoint];
        if (at !== undefined) {
          queries[breakpoint] = { ...queries[breakpoint], [variable]: toCss(at) };
        }
      });
    }
  });

  const media = getSortedBreakpoints(keys(queries), theme.breakpoints).map((breakpoint) => ({
    query: `(min-width: ${theme.breakpoints[breakpoint.value]})`,
    styles: queries[breakpoint.value],
  }));

  return <InlineStyles styles={styles} media={media} selector={selector} />;
}
