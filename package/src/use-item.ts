import { useIsomorphicEffect } from '@mantine/hooks';
import React, { useCallback, useId, useRef, useSyncExternalStore } from 'react';
import { useDotMapContext } from './DotMap.context';
import type { Item } from './engine';

type Handlers = Pick<
  React.DOMAttributes<Element>,
  'onPointerEnter' | 'onPointerLeave' | 'onFocus' | 'onBlur' | 'onKeyDown' | 'onClick'
>;

interface UseItemInput extends Omit<Item, 'element' | 'reachable' | 'dot' | 'label'> {
  /** What `highlight` calls it by */
  highlightKey: string;
  moving: boolean;
  handlers: Handlers;
  dot?: React.RefObject<HTMLElement | null>;
  label?: React.RefObject<HTMLElement | null>;
}

const MOVES: Record<string, -1 | 1 | 'first' | 'last'> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
  Home: 'first',
  End: 'last',
};

/** Whether the focus came by a key. A browser that does not know says yes: the tooltip is better seen. */
function isFocusVisible(element: Element) {
  try {
    return element.matches(':focus-visible');
  } catch {
    return true;
  }
}

/** What a region and a marker share: the pointer, the focus, the one tab stop and the tooltip. */
export function useItem({
  kind,
  tip,
  code,
  at,
  highlightKey,
  moving,
  handlers,
  dot,
  label,
}: UseItemInput) {
  const { engine } = useDotMapContext();
  const id = useId();
  const element = useRef<Element>(null);
  const touch = useRef(false);
  const reachable = Boolean(tip || handlers.onClick);

  const active = useSyncExternalStore(
    engine.subscribe,
    () => engine.isActive(id, highlightKey),
    () => false
  );
  const tabStop = useSyncExternalStore(
    engine.subscribe,
    () => engine.tabStop === id,
    () => false
  );

  useIsomorphicEffect(() => {
    engine.setItem(
      id,
      {
        kind,
        element: element.current!,
        reachable,
        tip,
        code,
        at,
        dot: dot?.current,
        label: label?.current,
      },
      moving
    );
  });
  useIsomorphicEffect(() => () => engine.remove(id), [engine, id]);

  return {
    active,
    ref: useCallback((node: Element | null) => {
      element.current = node;
    }, []),
    itemProps: {
      tabIndex: reachable ? (tabStop ? 0 : -1) : undefined,
      onPointerEnter: (event: React.PointerEvent<any>) => {
        handlers.onPointerEnter?.(event);
        touch.current = event.pointerType === 'touch';
        if (!touch.current) {
          engine.enter(id, event);
        }
      },
      onPointerLeave: (event: React.PointerEvent<any>) => {
        handlers.onPointerLeave?.(event);
        if (event.pointerType !== 'touch') {
          engine.leave(id);
        }
      },
      onFocus: (event: React.FocusEvent<any>) => {
        handlers.onFocus?.(event);
        engine.focused(id);
        if (isFocusVisible(event.currentTarget)) {
          engine.enter(id);
        }
      },
      onBlur: (event: React.FocusEvent<any>) => {
        handlers.onBlur?.(event);
        engine.leave(id);
      },
      onClick: (event: React.MouseEvent<any>) => {
        handlers.onClick?.(event);
        if (touch.current) {
          engine.tap(id, event.currentTarget, event);
        }
      },
      onKeyDown: (event: React.KeyboardEvent<any>) => {
        handlers.onKeyDown?.(event);
        touch.current = false; // the click that Enter makes is not a tap
        const modified = event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
        if (event.defaultPrevented || modified) {
          return;
        }
        if (event.key === 'Escape') {
          engine.closeTip();
        } else if (reachable && event.key in MOVES) {
          event.preventDefault();
          engine.move(id, MOVES[event.key]);
        }
      },
    },
  };
}
