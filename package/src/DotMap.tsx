import {
  Box,
  createVarsResolver,
  factory,
  getThemeColor,
  useProps,
  useRandomClassName,
  useStyles,
  type BoxProps,
  type ElementProps,
  type Factory,
  type MantineColor,
  type StyleProp,
  type StylesApiProps,
  type TooltipProps,
} from '@mantine/core';
import { useIsomorphicEffect } from '@mantine/hooks';
import React, { Children, useMemo, useRef, useState } from 'react';
import { DotMapProvider } from './DotMap.context';
import { DotMapArc, type DotMapArcStylesNames } from './DotMapArc';
import { DotMapMarker, type DotMapMarkerStylesNames } from './DotMapMarker';
import { DotMapMediaVariables } from './DotMapMediaVariables';
import { DotMapRegion, type DotMapRegionStylesNames } from './DotMapRegion';
import { DotMapTooltip } from './DotMapTooltip';
import { DotMapEngine } from './engine';
import {
  clamp,
  getGrid,
  type DotMapDotShape,
  type DotMapProjection,
  type DotMapView,
} from './grid';
import type { DotMapController, DotMapRemote } from './use-dot-map';
import classes from './DotMap.module.css';

export type DotMapStylesNames =
  | 'root'
  | 'stage'
  | 'land'
  | DotMapRegionStylesNames
  | DotMapArcStylesNames
  | DotMapMarkerStylesNames
  | 'tooltip'
  | 'legend'
  | 'legendScale';

export type DotMapCssVariables = {
  root:
    | '--dot-map-dot-size'
    | '--dot-map-marker-size'
    | '--dot-map-arc-width'
    | '--dot-map-color'
    | '--dot-map-land'
    | '--dot-map-strong';
};

export interface DotMapBaseProps {
  /** What the map shows: the world, a continent, or a box of `west`, `south`, `east` and `north`, `'world'` by default */
  view?: DotMapView;

  /** Dots from one side of the map to the other, `144` by default. A dot is never finer than half a degree, so a small box has fewer */
  density?: number;

  /** `'equirectangular'` by default, or `'mercator'`, the shape of the maps of the web */
  projection?: DotMapProjection;

  /** Shape of the dots, `'circle'` by default */
  dotShape?: DotMapDotShape;

  /** Size of a dot as a share of the space it has, from `0.2` to `1`, `0.62` by default */
  dotSize?: StyleProp<number>;

  /** Key of `theme.colors` or any CSS color for values, markers and arcs, the primary color by default. It is deepened in the light scheme and lightened in the dark one, so that it reads on the page */
  color?: MantineColor;

  /** Key of `theme.colors` or any CSS color for the dots of the land, a gray of the color scheme by default */
  landColor?: MantineColor;

  /** Diameter of the markers, `10` by default */
  markerSize?: StyleProp<number | string>;

  /** Width of the arcs in px, whatever the width of the map, `1.5` by default */
  arcWidth?: StyleProp<number>;

  /** The values at the two ends of the scale, `[0, 1]` by default */
  domain?: [number, number];

  /** Bends the scale: it takes the place of a value in the `domain`, from 0 to 1, and gives it back. `Math.sqrt` when a few values are far above the others */
  scale?: (share: number) => number;

  /** Writes a value in the tooltip, in the legend and for screen readers, `value.toLocaleString(locale)` by default */
  valueFormatter?: (value: number) => string;

  /** Language of the names of the countries and of the numbers, `'en'` by default. It is not the browser's, which the server cannot know */
  locale?: string;

  /** A tooltip on the regions and the markers, `true` by default */
  withTooltip?: boolean;

  /** Props passed down to the `Tooltip` */
  tooltipProps?: Partial<TooltipProps>;

  /** The scale of the values under the map, `false` by default */
  withLegend?: boolean;

  /** `aria-label` of the root element, `'World map'` by default */
  ariaLabel?: string;

  /** Controller from `useDotMap` */
  controller?: DotMapController;

  /** `DotMap.Region`, `DotMap.Arc` and `DotMap.Marker` */
  children?: React.ReactNode;
}

export interface DotMapProps
  extends
    BoxProps,
    DotMapBaseProps,
    StylesApiProps<DotMapFactory>,
    ElementProps<'div', keyof DotMapBaseProps> {}

export type DotMapFactory = Factory<{
  props: DotMapProps;
  ref: HTMLDivElement;
  stylesNames: DotMapStylesNames;
  vars: DotMapCssVariables;
  staticComponents: {
    Region: typeof DotMapRegion;
    Arc: typeof DotMapArc;
    Marker: typeof DotMapMarker;
  };
}>;

const defaultProps = {
  view: 'world',
  density: 144,
  projection: 'equirectangular',
  dotShape: 'circle',
  dotSize: 0.62,
  markerSize: 10,
  arcWidth: 1.5,
  domain: [0, 1],
  locale: 'en',
  withTooltip: true,
  withLegend: false,
  ariaLabel: 'World map',
} satisfies Partial<DotMapProps>;

const varsResolver = createVarsResolver<DotMapFactory>((theme, { color, landColor }) => ({
  // The sizes are responsive: DotMapMediaVariables writes them in a style sheet.
  root: {
    '--dot-map-color': color ? getThemeColor(color, theme) : undefined,
    '--dot-map-land': landColor ? getThemeColor(landColor, theme) : undefined,
  } as Record<DotMapCssVariables['root'], string | undefined>,
}));

const LEGEND_DOTS = 9;

export const DotMap = factory<DotMapFactory>((_props) => {
  const props = useProps('DotMap', defaultProps, _props);
  const {
    view,
    density,
    projection,
    dotShape,
    dotSize,
    color,
    landColor,
    markerSize,
    arcWidth,
    domain,
    scale,
    valueFormatter,
    locale,
    withTooltip,
    tooltipProps,
    withLegend,
    ariaLabel,
    controller,
    children,
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    mod,
    ...others
  } = props;

  const getStyles = useStyles<DotMapFactory>({
    name: 'DotMap',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    varsResolver,
  });

  const responsiveClassName = useRandomClassName();
  const stage = useRef<HTMLDivElement>(null);
  const [engine] = useState(() => new DotMapEngine());
  const grid = getGrid(view, projection, density);

  const names = useMemo(() => new Intl.DisplayNames(locale, { type: 'region' }), [locale]);
  const formatValue = valueFormatter ?? ((value: number) => value.toLocaleString(locale));

  const [low, high] = domain;
  const bend = (share: number) => clamp((scale ? scale(share) : share) || 0, 0, 1);
  const toScale = (value: number) =>
    // With one value for both ends there is no scale: what reaches it is full.
    bend(low === high ? Number(value >= high) : clamp((value - low) / (high - low), 0, 1));

  useIsomorphicEffect(() => engine.attach(stage.current!), [engine]);
  useIsomorphicEffect(() => {
    engine.setGrid(grid);
    engine.flush();
  });

  const remote = controller as unknown as DotMapRemote | undefined; // its type allows no other
  useIsomorphicEffect(() => remote?.connect(engine), [remote, engine]);

  const box = `0 0 ${grid.cols} ${grid.rows}`;
  const empty = Children.toArray(children).length === 0;

  return (
    <DotMapProvider
      value={{
        getStyles,
        engine,
        grid,
        dotShape,
        withTooltip,
        toScale,
        formatValue,
        nameOf: (code) => names.of(code) ?? code,
      }}
    >
      <DotMapMediaVariables
        selector={`.${responsiveClassName}`}
        defaults={defaultProps}
        dotSize={dotSize}
        markerSize={markerSize}
        arcWidth={arcWidth}
      />
      <Box
        // A picture with something in it is a group: what it holds has its own names.
        role={empty && !withLegend ? 'img' : 'group'}
        aria-label={ariaLabel}
        {...getStyles('root', { className: responsiveClassName })}
        mod={mod}
        {...others}
      >
        <div
          {...getStyles('stage', {
            style: {
              '--dot-map-ratio': `${grid.cols} / ${grid.rows}`,
              // One pixel in cells, until the map is measured.
              '--dot-map-px': `${(grid.cols / 900).toFixed(4)}px`,
            } as React.CSSProperties,
          })}
          ref={stage}
          data-shape={dotShape}
        >
          <svg {...getStyles('land')} viewBox={box} aria-hidden>
            <path d={grid.path(dotShape)} />
          </svg>
          <div className={classes.items}>{children}</div>
          {withTooltip && <DotMapTooltip tooltipProps={tooltipProps} />}
        </div>
        {withLegend && (
          <div {...getStyles('legend')}>
            <span>{formatValue(low)}</span>
            <svg
              {...getStyles('legendScale')}
              viewBox={`0 0 ${LEGEND_DOTS} 1`}
              data-shape={dotShape}
              aria-hidden
            >
              {Array.from({ length: LEGEND_DOTS }, (_, i) => (
                <path
                  key={i}
                  {...getStyles('regionDots', {
                    style: {
                      '--region-scale': Number(bend(i / (LEGEND_DOTS - 1)).toFixed(3)),
                    } as React.CSSProperties,
                  })}
                  d={`M${i + 0.5} .5${dotShape === 'diamond' ? 'l.01.01' : 'h.01'}`}
                />
              ))}
            </svg>
            <span>{formatValue(high)}</span>
          </div>
        )}
      </Box>
    </DotMapProvider>
  );
});

DotMap.classes = classes;
DotMap.displayName = 'DotMap';
DotMap.Region = DotMapRegion;
DotMap.Arc = DotMapArc;
DotMap.Marker = DotMapMarker;
