import {
  Box,
  factory,
  getThemeColor,
  useMantineTheme,
  useProps,
  type BoxProps,
  type CompoundStylesApiProps,
  type ElementProps,
  type Factory,
  type MantineColor,
} from '@mantine/core';
import { useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import React, { useId, useMemo, useRef } from 'react';
import { arcPoints, getArc, type DotMapPlace } from './arc';
import { useDotMapContext } from './DotMap.context';
import { clamp } from './grid';

export type DotMapArcStylesNames = 'arc' | 'arcLine' | 'arcTraveler' | 'arcLanding';

export interface DotMapArcProps
  extends
    BoxProps,
    CompoundStylesApiProps<DotMapArcFactory>,
    ElementProps<'svg', 'color' | 'children' | 'from' | 'to' | 'display' | 'opacity'> {
  /** Where the arc leaves from */
  from: DotMapPlace;

  /** Where it lands. It goes by the shorter way round the earth, over the edge of the map when that is it */
  to: DotMapPlace;

  /** The arc draws itself, then a light travels along it and a ring opens where it lands, `false` by default */
  animated?: boolean;

  /** Milliseconds before the arc starts, `0` by default: to send several one after the other */
  delay?: number;

  /** Milliseconds from one landing to the next, longer for a longer arc by default */
  duration?: number;

  /** How far the arc bends from the straight line, `0.3` by default. `0` is straight, a negative number bends it down */
  curvature?: number;

  /** Key of `theme.colors` or any CSS color, the map's by default */
  color?: MantineColor;

  /** What a screen reader says of the arc, which it skips without this */
  label?: string;
}

export type DotMapArcFactory = Factory<{
  props: DotMapArcProps;
  ref: SVGSVGElement;
  stylesNames: DotMapArcStylesNames;
  compound: true;
}>;

const defaultProps = {
  animated: false,
  delay: 0,
  curvature: 0.3,
} satisfies Partial<DotMapArcProps>;

export const DotMapArc = factory<DotMapArcFactory>((_props) => {
  const {
    from,
    to,
    animated,
    delay,
    duration,
    curvature,
    color,
    label,
    classNames,
    className,
    style,
    styles,
    vars: _vars,
    mod,
    ref,
    ...others
  } = useProps('DotMapArc', defaultProps, _props);
  const theme = useMantineTheme();
  const { getStyles, engine, grid } = useDotMapContext();
  const id = useId();
  const element = useRef<SVGSVGElement>(null);
  const merged = useMergedRef(element, ref);
  const gradient = `dot-map-${id.replace(/[^\w-]/g, '')}`;

  const arc = useMemo(
    () => getArc(grid, { lat: from.lat, lng: from.lng }, { lat: to.lat, lng: to.lng }, curvature),
    [grid, from.lat, from.lng, to.lat, to.lng, curvature]
  );

  useIsomorphicEffect(
    () =>
      engine.setArc(id, {
        element: element.current,
        points: arcPoints(arc),
        moving: Boolean(animated) && arc.shifts.length > 0,
        delay,
      }),
    [engine, id, arc, animated, delay]
  );
  useIsomorphicEffect(() => () => engine.remove(id), [engine, id]);

  if (!arc.shifts.length) {
    return null;
  }

  // The same speed whatever the density: lengths as on a map of 144 dots.
  const length = (arc.length * 144) / grid.cols;
  const part = { classNames, styles };
  const traveler = getStyles('arcTraveler', part);

  return (
    <Box
      component="svg"
      viewBox={`0 0 ${grid.cols} ${grid.rows}`}
      {...(label === undefined ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label })}
      {...getStyles('arc', { className, style, ...part })}
      __vars={{
        '--arc-delay': `${delay}ms`,
        '--arc-draw': `${Math.round(600 + 9 * length)}ms`,
        '--arc-loop': `${duration ?? Math.round(clamp(2200 + 34 * length, 2600, 5200))}ms`,
        '--dot-map-color': color === undefined ? undefined : getThemeColor(color, theme),
      }}
      mod={[{ animated, color: color !== undefined }, mod]}
      {...others}
      ref={merged}
    >
      <defs>
        <linearGradient
          id={gradient}
          gradientUnits="userSpaceOnUse"
          x1={arc.start[0]}
          y1={arc.start[1]}
          x2={arc.end[0]}
          y2={arc.end[1]}
        >
          <stop offset="0" stopColor="var(--dot-map-strong)" stopOpacity={0.3} />
          <stop offset="1" stopColor="var(--dot-map-strong)" />
        </linearGradient>
      </defs>
      {arc.shifts.map((shift) => (
        // Not the shift itself, which is in cells: another density would start this half again.
        <g key={Math.sign(shift)} transform={shift ? `translate(${shift} 0)` : undefined}>
          <path
            {...getStyles('arcLine', part)}
            pathLength={1}
            stroke={`url(#${gradient})`}
            d={arc.path}
          />
          {animated && (
            <>
              <path {...traveler} data-part="tail" pathLength={1} d={arc.path} />
              <path {...traveler} data-part="head" pathLength={1} d={arc.path} />
              <circle {...getStyles('arcLanding', part)} cx={arc.end[0]} cy={arc.end[1]} />
            </>
          )}
        </g>
      ))}
    </Box>
  );
});

DotMapArc.displayName = 'DotMapArc';
