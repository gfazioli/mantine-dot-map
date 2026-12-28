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
import { useMergedRef } from '@mantine/hooks';
import React, { useEffect } from 'react';
import { useDotMapContext } from './DotMap.context';
import { isCountry } from './grid';
import { useItem } from './use-item';

export type DotMapRegionStylesNames = 'region' | 'regionDots';

export interface DotMapRegionProps
  extends
    BoxProps,
    CompoundStylesApiProps<DotMapRegionFactory>,
    ElementProps<'svg', 'color' | 'children' | 'display' | 'opacity'> {
  /** Country, as an ISO 3166-1 alpha-2 code: `'IT'`. Kosovo is `'XK'` */
  code: string;

  /** Its place in the `domain` of the map sets the color and the size of the dots. Without it the region takes the full color */
  value?: number;

  /** Key of `theme.colors` or any CSS color, the map's by default: for groups rather than amounts */
  color?: MantineColor;

  /** Name of the region, the country's own by default, in the `locale` of the map */
  label?: string;

  /** What the tooltip says under the name, the formatted `value` by default. `false` for no tooltip */
  tooltip?: React.ReactNode;
}

export type DotMapRegionFactory = Factory<{
  props: DotMapRegionProps;
  ref: SVGSVGElement;
  stylesNames: DotMapRegionStylesNames;
  compound: true;
}>;

/** A country with fewer dots than this gets a wider target. */
const FEW = 3;

export const DotMapRegion = factory<DotMapRegionFactory>((_props) => {
  const props = useProps('DotMapRegion', null, _props);
  const { grid } = useDotMapContext();
  const code = props.code.toUpperCase();

  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' && !isCountry(code)) {
      // oxlint-disable-next-line no-console
      console.error(
        `[@gfazioli/mantine-dot-map] "${code}" is not a country of the map: DotMap.Region takes an ISO 3166-1 alpha-2 code, as "IT".`
      );
    }
  }, [code]);

  return grid.cells(code).length > 0 ? <Region {...props} code={code} /> : null;
});

function Region({
  code,
  value,
  color,
  label,
  tooltip,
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
}: DotMapRegionProps & { ref?: React.Ref<SVGSVGElement> }) {
  const theme = useMantineTheme();
  const { getStyles, grid, dotShape, withTooltip, toScale, formatValue, nameOf } =
    useDotMapContext();

  const name = label ?? nameOf(code);
  const amount = value === undefined ? undefined : formatValue(value);
  const said = tooltip === undefined ? amount : tooltip;
  const spoken = typeof said === 'string' || typeof said === 'number' ? said : amount;

  const {
    active,
    ref: itemRef,
    itemProps,
  } = useItem({
    kind: 'region',
    code,
    highlightKey: code,
    moving: false,
    tip: withTooltip && tooltip !== false ? { title: name, body: said } : null,
    handlers: { onPointerEnter, onPointerLeave, onFocus, onBlur, onKeyDown, onClick },
  });

  const path = grid.path(dotShape, code);
  const part = { classNames, styles };

  return (
    <Box
      component="svg"
      viewBox={`0 0 ${grid.cols} ${grid.rows}`}
      role={onClick ? 'button' : 'img'}
      // The names come from the system, and two may differ: Safari says "China mainland", Node "China".
      suppressHydrationWarning
      aria-label={spoken === undefined ? name : `${name}, ${spoken}`}
      {...getStyles('region', { className, style, ...part })}
      __vars={{
        '--region-scale': String(Number((value === undefined ? 1 : toScale(value)).toFixed(3))),
        '--dot-map-color': color === undefined ? undefined : getThemeColor(color, theme),
      }}
      mod={[{ active, few: grid.cells(code).length < FEW, color: color !== undefined }, mod]}
      {...others}
      {...itemProps}
      onKeyDown={(event: React.KeyboardEvent<SVGSVGElement>) => {
        itemProps.onKeyDown(event);
        // An SVG has no button: Enter and Space press it here.
        if (onClick && !event.defaultPrevented && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          event.currentTarget.dispatchEvent(
            new MouseEvent('click', { bubbles: true, cancelable: true })
          );
        }
      }}
      ref={useMergedRef(itemRef, ref)}
    >
      <path data-part="outline" d={path} />
      <path data-part="plate" d={path} />
      <path {...getStyles('regionDots', part)} d={path} />
    </Box>
  );
}

DotMapRegion.displayName = 'DotMapRegion';
