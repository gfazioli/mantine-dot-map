import { Text, Tooltip, type TooltipProps } from '@mantine/core';
import React, { useRef, useSyncExternalStore } from 'react';
import { useDotMapContext } from './DotMap.context';
import type { Tip } from './engine';

/** The one tooltip of the map, on a point that moves to the item that is lit. */
export function DotMapTooltip({ tooltipProps }: { tooltipProps?: Partial<TooltipProps> }) {
  const { engine, getStyles } = useDotMapContext();
  const tip = useSyncExternalStore(
    engine.subscribe,
    () => engine.tip,
    () => null
  );
  // What it said stays while it fades.
  const last = useRef<Tip>(null);
  if (tip) {
    last.current = tip;
  }
  const shown = tip ?? last.current;
  if (!shown) {
    return null;
  }

  const { className, style } = getStyles('tooltip');
  return (
    <Tooltip
      // A new one for each item: it never slides across the map.
      key={`${shown.id}-${shown.x}-${shown.y}`}
      classNames={{ tooltip: className }}
      styles={{ tooltip: style }}
      position="top"
      offset={10}
      label={
        <>
          <Text span inherit display="block" fw={600}>
            {shown.title}
          </Text>
          {shown.body}
        </>
      }
      {...tooltipProps}
      opened={tip !== null}
    >
      <div
        aria-hidden
        style={{
          position: 'absolute',
          left: `${shown.x}%`,
          top: `${shown.y}%`,
          width: 0,
          height: 0,
          pointerEvents: 'none',
        }}
      />
    </Tooltip>
  );
}
