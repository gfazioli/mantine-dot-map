import { useState } from 'react';

/** What `useDotMap` returns. A class only for the types: with a protected member, a copy or a hand-made one is refused. */
declare class DotMapController {
  protected readonly remote: true;

  /** `false` after `pause()`. Reading it renders nothing: keep your own state for a button that changes */
  readonly playing: boolean;

  /** Arcs and pulses move again from where they stopped */
  readonly play: () => void;

  /** Arcs and pulses stop where they are */
  readonly pause: () => void;

  /** The arcs are drawn again from the start, and a paused map plays */
  readonly replay: () => void;

  /** Lights a region, by its `code`, or a marker, by its `label`, as the pointer does and with no tooltip. `null` lights nothing */
  readonly highlight: (key: string | null) => void;
}

export type { DotMapController };

export type DotMapActions = Pick<DotMapController, 'play' | 'pause' | 'replay' | 'highlight'>;

/** The controller the map connects to: with no map on screen its methods do nothing. */
export class DotMapRemote {
  private map: (DotMapActions & { readonly playing: boolean }) | null = null;

  connect(map: DotMapActions & { readonly playing: boolean }) {
    this.map = map;
    return () => {
      if (this.map === map) {
        this.map = null;
      }
    };
  }

  get playing() {
    return this.map?.playing ?? false;
  }

  play = () => this.map?.play();
  pause = () => this.map?.pause();
  replay = () => this.map?.replay();
  highlight = (key: string | null) => this.map?.highlight(key);
}

/**
 * A stable controller for one `DotMap`: pass it to the `controller` prop. Its methods can be handed to
 * an event as they are, and none of them renders the component that calls the hook.
 */
export function useDotMap(): DotMapController {
  const [controller] = useState(() => new DotMapRemote());
  return controller as unknown as DotMapController;
}
