import {
  Box,
  factory,
  getThemeColor,
  rem,
  useMantineTheme,
  useProps,
  type BoxProps,
  type CompoundStylesApiProps,
  type ElementProps,
  type Factory,
  type MantineColor,
} from '@mantine/core';
import { useMergedRef } from '@mantine/hooks';
import React, { useRef } from 'react';
import type { DotMapPlace } from './arc';
import { useDotMapContext } from './DotMap.context';
import type { Cell } from './grid';
import { useItem } from './use-item';

export type DotMapMarkerStylesNames = 'marker' | 'markerDot' | 'pulse' | 'label';

export interface DotMapMarkerProps
  extends
    BoxProps,
    DotMapPlace,
    CompoundStylesApiProps<DotMapMarkerFactory>,
    ElementProps<'div', 'color'> {
  /** Name of the place: what a screen reader says and the first line of the tooltip */
  label: string;

  /** Shows the label by the marker, on the side that is free, `false` by default. It is hidden where no side is */
  withLabel?: boolean;

  /** What the tooltip says under the label. `false` for no tooltip */
  tooltip?: React.ReactNode;

  /** Two rings open around the marker, one after the other, `false` by default */
  pulse?: boolean;

  /** Key of `theme.colors` or any CSS color, the map's by default */
  color?: MantineColor;

  /** Diameter of the marker, the map's `markerSize` by default */
  size?: number | string;

  /** Takes the place of the dot: an `Avatar`, a `Led`. Keep it free of links and buttons, and give the marker an `onClick` */
  children?: React.ReactNode;
}

export type DotMapMarkerFactory = Factory<{
  props: DotMapMarkerProps;
  ref: HTMLDivElement;
  stylesNames: DotMapMarkerStylesNames;
  compound: true;
}>;

const defaultProps = {
  withLabel: false,
  pulse: false,
} satisfies Partial<DotMapMarkerProps>;

export const DotMapMarker = factory<DotMapMarkerFactory>((_props) => {
  const { lat, lng, ...props } = useProps('DotMapMarker', defaultProps, _props);
  const { grid } = useDotMapContext();
  const at = grid.project(lat, lng);
  const inView = at[0] >= 0 && at[1] >= 0 && at[0] <= grid.cols && at[1] <= grid.rows;
  return inView ? <Marker {...props} at={at} /> : null;
});

function Marker({
  at,
  label,
  withLabel,
  tooltip,
  pulse,
  color,
  size,
  children,
  classNames,
  className,
  style,
  styles,
  vars: _vars,
  mod,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  onKeyDown,
  onClick,
  ref,
  ...others
}: Omit<DotMapMarkerProps, 'lat' | 'lng'> & { at: Cell; ref?: React.Ref<HTMLDivElement> }) {
  const theme = useMantineTheme();
  const { getStyles, grid, withTooltip } = useDotMapContext();
  const dotRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  const {
    active,
    ref: itemRef,
    itemProps,
  } = useItem({
    kind: 'marker',
    at,
    highlightKey: label,
    moving: Boolean(pulse),
    tip: withTooltip && tooltip !== false ? { title: label, body: tooltip } : null,
    dot: dotRef,
    label: labelRef,
    handlers: { onPointerEnter, onPointerLeave, onFocus, onBlur, onKeyDown, onClick },
  });

  const part = { classNames, styles };
  const said = typeof tooltip === 'string' || typeof tooltip === 'number';

  return (
    <Box
      component={(onClick ? 'button' : 'div') as 'div'}
      {...(onClick ? { type: 'button' } : { role: 'img' })}
      aria-label={said ? `${label}, ${tooltip}` : label}
      {...getStyles('marker', { className, style, ...part })}
      __vars={{
        '--marker-x': `${Number(((at[0] / grid.cols) * 100).toFixed(3))}%`,
        '--marker-y': `${Number(((at[1] / grid.rows) * 100).toFixed(3))}%`,
        '--dot-map-marker-size': size === undefined ? undefined : rem(size),
        '--dot-map-color': color === undefined ? undefined : getThemeColor(color, theme),
      }}
      mod={[{ active, pulse, color: color !== undefined, custom: Boolean(children) }, mod]}
      {...others}
      {...itemProps}
      ref={useMergedRef<HTMLDivElement>(itemRef, ref)}
    >
      {pulse && (
        <>
          <span {...getStyles('pulse', part)} />
          <span {...getStyles('pulse', part)} />
        </>
      )}
      <span {...getStyles('markerDot', part)} ref={dotRef}>
        {children}
      </span>
      {withLabel && (
        <span {...getStyles('label', part)} ref={labelRef}>
          {label}
        </span>
      )}
    </Box>
  );
}

DotMapMarker.displayName = 'DotMapMarker';
