import { MantineProvider } from '@mantine/core';
import { act, fireEvent, render as testingRender, screen } from '@testing-library/react';
import React, { createRef, StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { DotMap, useDotMap, type DotMapController, type DotMapProps } from './index';

// oxlint-disable-next-line typescript/no-require-imports
const { renderToString } = require('react-dom/server.node') as {
  renderToString: (node: React.ReactNode) => string;
};
// jest-axe has no types of its own
// oxlint-disable-next-line typescript/no-require-imports
const { axe } = require('jest-axe') as {
  axe: (html: Element) => Promise<{ violations: { id: string }[] }>;
};

// jsdom has no PointerEvent, and without it a pointer has no type and no coordinates
class Pointer extends MouseEvent {
  pointerType: string;
  constructor(type: string, init: PointerEventInit = {}) {
    super(type, init);
    this.pointerType = init.pointerType ?? 'mouse';
  }
}
window.PointerEvent = Pointer as unknown as typeof PointerEvent;

const ui = (node: React.ReactNode) => <MantineProvider env="test">{node}</MantineProvider>;
const render = (node: React.ReactNode) => {
  const view = testingRender(ui(node));
  return { ...view, update: (next: React.ReactNode) => view.rerender(ui(next)) };
};

const milan = { lat: 45.46, lng: 9.19 };
const tokyo = { lat: 35.68, lng: 139.69 };
const get = (name: string) => screen.getByLabelText(name);
const part = (name: string) => document.querySelector<HTMLElement>(`.mantine-DotMap-${name}`);
const parts = (name: string) => [
  ...document.querySelectorAll<HTMLElement>(`.mantine-DotMap-${name}`),
];
const tooltip = () => part('tooltip')?.textContent ?? null;
const hover = (element: Element) => fireEvent.pointerEnter(element, { pointerType: 'mouse' });
const leave = (element: Element) => fireEvent.pointerLeave(element, { pointerType: 'mouse' });
const key = (name: string, init = {}) =>
  fireEvent.keyDown(document.activeElement!, { key: name, ...init });

function Full({ children, wait, ...props }: Partial<DotMapProps> & { wait?: number }) {
  return (
    <DotMap domain={[0, 100]} {...props}>
      <DotMap.Marker {...milan} label="Milan" tooltip="Headquarters" withLabel pulse />
      <DotMap.Region code="IT" value={50} />
      <DotMap.Region code="br" value={1200} />
      <DotMap.Arc from={milan} to={tokyo} animated delay={wait} />
      <DotMap.Marker {...tokyo} label="Tokyo" />
      {children}
    </DotMap>
  );
}

describe('DotMap', () => {
  it('has its static parts, names and ref', () => {
    expect([DotMap.displayName, DotMap.Region.displayName]).toEqual(['DotMap', 'DotMapRegion']);
    expect([DotMap.Arc.displayName, DotMap.Marker.displayName]).toEqual([
      'DotMapArc',
      'DotMapMarker',
    ]);
    expect(DotMap.varsResolver).toBeInstanceOf(Function);
    const root = createRef<HTMLDivElement>();
    const region = createRef<SVGSVGElement>();
    const marker = createRef<HTMLDivElement>();
    render(
      <DotMap ref={root} data-map>
        <DotMap.Region ref={region} code="IT" />
        <DotMap.Marker ref={marker} {...milan} label="Milan" />
      </DotMap>
    );
    expect(root.current).toHaveAttribute('data-map');
    expect(region.current).toBe(get('Italy'));
    expect(marker.current).toBe(get('Milan'));
  });

  it('is a picture when it is empty and a group when it holds something', () => {
    const { update } = render(<DotMap />);
    expect(screen.getByRole('img', { name: 'World map' })).toBe(part('root'));
    update(
      <DotMap ariaLabel="Offices">
        <DotMap.Region code="IT" />
      </DotMap>
    );
    expect(screen.getByRole('group', { name: 'Offices' })).toBe(part('root'));
  });

  it('names a region with its value, in the language of the map', () => {
    const { update } = render(<Full />);
    expect(get('Italy, 50')).toHaveAttribute('role', 'img');
    expect(get('Brazil, 1,200')).toBeInTheDocument();
    update(<Full locale="it" valueFormatter={(value) => `${value} visite`} />);
    expect(get('Italia, 50 visite')).toBeInTheDocument();
  });

  it('puts a value on the scale, bends it and holds it in', () => {
    const scaleOf = (label: string) => get(label).style.getPropertyValue('--region-scale');
    const { update } = render(<Full />);
    expect([scaleOf('Italy, 50'), scaleOf('Brazil, 1,200')]).toEqual(['0.5', '1']);
    update(<Full scale={(share) => share * share} />);
    expect(scaleOf('Italy, 50')).toBe('0.25');
    update(<Full domain={[50, 50]} />);
    expect(scaleOf('Italy, 50')).toBe('1');
    update(<Full domain={[100, 0]} />);
    expect(scaleOf('Italy, 50')).toBe('0.5');
    update(
      <DotMap>
        <DotMap.Region code="FR" value={NaN} label="Nothing" />
        <DotMap.Region code="IT" />
      </DotMap>
    );
    expect(get('Nothing, NaN').style.getPropertyValue('--region-scale')).toBe('0');
    expect(scaleOf('Italy')).toBe('1');
  });

  it('says which code it does not know, and draws nothing for it', () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <DotMap>
        <DotMap.Region code="ZZ" />
      </DotMap>
    );
    expect(parts('region')).toHaveLength(0);
    expect(error).toHaveBeenCalledTimes(1);
    expect(error.mock.calls[0][0]).toContain('"ZZ"');
    error.mockRestore();
  });

  it('leaves out what is out of view', () => {
    render(<Full view="europe" />);
    expect(screen.queryByLabelText('Tokyo')).toBeNull();
    expect(screen.queryByLabelText('Brazil, 1,200')).toBeNull();
    expect(get('Italy, 50')).toBeInTheDocument();
  });

  it('shows a legend with the two ends', () => {
    render(<Full withLegend />);
    expect(part('legend')).toHaveTextContent('0100');
    expect(part('legendScale')!.querySelectorAll('path')).toHaveLength(9);
  });

  it('draws an arc twice when it goes round the edge', () => {
    render(
      <DotMap>
        <DotMap.Arc from={tokyo} to={{ lat: 37.77, lng: -122.42 }} label="Pacific" />
      </DotMap>
    );
    expect(get('Pacific').querySelectorAll('g')).toHaveLength(2);
    expect(parts('arcTraveler')).toHaveLength(0);
  });
});

describe('density', () => {
  it('keeps both halves of an arc over the date line, so that they stay in step', () => {
    const map = (density: number) => (
      <DotMap density={density}>
        <DotMap.Arc from={tokyo} to={{ lat: 37.77, lng: -122.42 }} label="Pacific" animated />
      </DotMap>
    );
    const { update } = render(map(144));
    const halves = [...get('Pacific').querySelectorAll('g')];
    expect(halves).toHaveLength(2);
    update(map(96));
    expect([...get('Pacific').querySelectorAll('g')]).toEqual(halves);
    halves.forEach((half) => expect(half).toBeInTheDocument());
  });
});

describe('tooltip', () => {
  it('opens on the item under the pointer, and leaves with it', () => {
    render(<Full />);
    hover(get('Italy, 50'));
    expect(tooltip()).toBe('Italy50');
    expect(get('Italy, 50')).toHaveAttribute('data-active');
    leave(get('Italy, 50'));
    expect(get('Italy, 50')).not.toHaveAttribute('data-active');
    hover(get('Milan, Headquarters'));
    expect(tooltip()).toBe('MilanHeadquarters');
  });

  it('follows a value that changes while it is open', () => {
    const map = (value: number) => (
      <DotMap>
        <DotMap.Region code="IT" value={value} />
      </DotMap>
    );
    const { update } = render(map(1));
    hover(get('Italy, 1'));
    update(map(2));
    expect(tooltip()).toBe('Italy2');
  });

  it('follows a marker that moves, and a region when the view changes', async () => {
    const at = () =>
      [...document.querySelectorAll<HTMLElement>('[aria-hidden]')].find(
        (node) => node.style.pointerEvents === 'none' && node.style.left
      )!.style.left;
    const map = (lng: number, view: DotMapProps['view'] = 'world') => (
      <DotMap view={view}>
        <DotMap.Region code="IT" />
        <DotMap.Marker lat={45} lng={lng} label="Van" />
      </DotMap>
    );
    const { update } = render(map(0));
    act(() => get('Van').focus());
    const before = at();
    await act(async () => update(map(20)));
    expect(Number.parseFloat(at()) - Number.parseFloat(before)).toBeCloseTo((20 / 360) * 100, 1);
    act(() => get('Italy').focus());
    const world = at();
    await act(async () => update(map(20, 'europe')));
    expect(at()).not.toBe(world);
  });

  it('opens for a zero under a label that is on the map', async () => {
    const map = (value: React.ReactNode) => (
      <DotMap>
        <DotMap.Marker {...milan} label="Milan" tooltip={value} withLabel />
      </DotMap>
    );
    const { update } = render(map(0));
    part('label')!.dataset.side = 'right';
    hover(get('Milan, 0'));
    expect(tooltip()).toBe('Milan0');
    await act(async () => update(map('')));
    expect(tooltip()).toBeNull();
  });

  it('closes when its item leaves the map', () => {
    const { update } = render(<Full />);
    hover(get('Italy, 50'));
    update(
      <DotMap>
        <DotMap.Region code="FR" />
      </DotMap>
    );
    expect(tooltip()).toBeNull();
  });

  it('can be turned off, for the map or for one item, and nothing is left to focus', () => {
    const { update } = render(<Full withTooltip={false} />);
    hover(get('Italy, 50'));
    expect(tooltip()).toBeNull();
    expect(document.querySelector('[tabindex]')).toBeNull();
    update(
      <DotMap>
        <DotMap.Region code="IT" tooltip={false} />
      </DotMap>
    );
    expect(get('Italy')).not.toHaveAttribute('tabindex');
  });

  it('opens with a tap and closes with a tap elsewhere', () => {
    render(<Full />);
    const italy = get('Italy, 50');
    const tap = { pointerType: 'touch' };
    fireEvent.pointerEnter(italy, tap);
    fireEvent.pointerLeave(italy, tap);
    expect(tooltip()).toBeNull();
    fireEvent.click(italy);
    expect(tooltip()).toBe('Italy50');
    fireEvent.pointerDown(italy);
    expect(italy).toHaveAttribute('data-active');
    fireEvent.pointerDown(document.body);
    expect(italy).not.toHaveAttribute('data-active');
  });
});

describe('keyboard', () => {
  const stops = () => [...document.querySelectorAll('[tabindex="0"]')];

  it('is one tab stop, regions before markers', () => {
    render(<Full />);
    expect(stops()).toEqual([get('Italy, 50')]);
    act(() => get('Italy, 50').focus());
    const order = ['Brazil, 1,200', 'Milan, Headquarters', 'Tokyo', 'Italy, 50'];
    order.forEach((name) => {
      key('ArrowRight');
      expect(get(name)).toHaveFocus();
      expect(stops()).toEqual([get(name)]);
    });
    key('ArrowLeft');
    expect(get('Tokyo')).toHaveFocus();
    key('Home');
    expect(get('Italy, 50')).toHaveFocus();
    key('End');
    expect(get('Tokyo')).toHaveFocus();
    key('ArrowRight', { metaKey: true });
    expect(get('Tokyo')).toHaveFocus();
  });

  it('keeps a tab stop when the one it had leaves', () => {
    const { update } = render(<Full />);
    act(() => get('Tokyo').focus());
    update(
      <DotMap>
        <DotMap.Region code="FR" />
        <DotMap.Region code="ES" />
      </DotMap>
    );
    expect(stops()).toEqual([get('France')]);
  });

  it('closes the tooltip with Escape', () => {
    render(<Full />);
    act(() => get('Italy, 50').focus());
    hover(get('Italy, 50'));
    key('Escape');
    leave(get('Italy, 50'));
    expect(get('Italy, 50')).toHaveFocus();
    expect(get('Italy, 50')).toHaveAttribute('data-active');
    expect(tooltip()).toBeNull();
  });

  it('comes back to the item with the focus when the pointer leaves another', () => {
    render(<Full />);
    act(() => get('Italy, 50').focus());
    expect(tooltip()).toBe('Italy50');
    hover(get('Milan, Headquarters'));
    expect(tooltip()).toBe('MilanHeadquarters');
    expect(get('Italy, 50')).not.toHaveAttribute('data-active');
    leave(get('Milan, Headquarters'));
    expect(tooltip()).toBe('Italy50');
    act(() => get('Italy, 50').blur());
    expect(document.querySelector('[data-active]')).toBeNull();
  });

  it('lights what came last, the pointer or the focus', () => {
    render(<Full />);
    hover(get('Italy, 50'));
    act(() => get('Italy, 50').focus());
    key('ArrowRight');
    expect(get('Brazil, 1,200')).toHaveFocus();
    expect(tooltip()).toBe('Brazil1,200');
    expect(get('Italy, 50')).not.toHaveAttribute('data-active');
    key('Escape');
    expect(tooltip()).toBeNull();
    key('ArrowRight');
    expect(tooltip()).toBe('MilanHeadquarters');
    hover(get('Tokyo'));
    expect(tooltip()).toBe('Tokyo');
    leave(get('Tokyo'));
    expect(tooltip()).toBe('MilanHeadquarters');
  });

  it('closes with Escape a tooltip of the pointer, wherever the focus is', () => {
    const { unmount } = render(<Full />);
    hover(get('Italy, 50'));
    expect(tooltip()).toBe('Italy50');
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(tooltip()).toBeNull();
    const remove = jest.spyOn(document, 'removeEventListener');
    unmount();
    expect(remove.mock.calls.map(([name]) => name)).toContain('keydown');
    remove.mockRestore();
  });

  it('presses a region with Enter and Space, and a marker is a button', () => {
    const onRegion = jest.fn();
    const onMarker = jest.fn();
    render(
      <DotMap>
        <DotMap.Region code="IT" onClick={onRegion} />
        <DotMap.Marker {...tokyo} label="Tokyo" onClick={onMarker} />
      </DotMap>
    );
    act(() => screen.getByRole('button', { name: 'Italy' }).focus());
    key('Enter');
    key(' ');
    expect(onRegion).toHaveBeenCalledTimes(2);
    const tokyoButton = screen.getByRole('button', { name: 'Tokyo' });
    expect(tokyoButton).toHaveAttribute('type', 'button');
    fireEvent.click(tokyoButton);
    expect(onMarker).toHaveBeenCalledTimes(1);
  });

  it('calls the handlers it is given', () => {
    const onPointerEnter = jest.fn();
    const onKeyDown = jest.fn((event: React.KeyboardEvent) => event.preventDefault());
    render(
      <DotMap>
        <DotMap.Region code="IT" {...{ onPointerEnter, onKeyDown }} />
        <DotMap.Region code="FR" />
      </DotMap>
    );
    hover(get('Italy'));
    act(() => get('Italy').focus());
    key('ArrowRight');
    expect(onPointerEnter).toHaveBeenCalledTimes(1);
    expect(get('Italy')).toHaveFocus();
  });
});

describe('controller', () => {
  let map: DotMapController;
  let renders = 0;
  function Controlled({ more, wait }: { more?: boolean; wait?: number }) {
    map = useDotMap();
    renders += 1;
    return (
      <Full controller={map} wait={wait}>
        {more && <DotMap.Arc from={tokyo} to={milan} animated />}
      </Full>
    );
  }

  it('plays, pauses and replays, and renders nothing', () => {
    render(<Controlled />);
    renders = 0;
    const stage = part('stage')!;
    expect(map.playing).toBe(true);
    expect(stage).toHaveAttribute('data-playing');
    act(() => map.pause());
    expect(map.playing).toBe(false);
    expect(stage).toHaveAttribute('data-paused');
    expect(stage).not.toHaveAttribute('data-playing');
    act(() => map.replay());
    expect(map.playing).toBe(true);
    expect(stage).toHaveAttribute('data-started');
    expect(renders).toBe(0);
  });

  it('lights a region or a marker, with no tooltip', () => {
    render(<Controlled />);
    act(() => map.highlight('IT'));
    expect(get('Italy, 50')).toHaveAttribute('data-active');
    act(() => map.highlight('it'));
    expect(get('Italy, 50')).toHaveAttribute('data-active');
    act(() => map.highlight('Tokyo'));
    expect(get('Italy, 50')).not.toHaveAttribute('data-active');
    expect(get('Tokyo')).toHaveAttribute('data-active');
    expect(tooltip()).toBeNull();
    act(() => map.highlight(null));
    expect(document.querySelector('[data-active]')).toBeNull();
  });

  it('shows the arcs when it is paused before it plays', async () => {
    let see: (seen: boolean) => void = () => {};
    const original = window.IntersectionObserver;
    window.IntersectionObserver = class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        see = (isIntersecting) => callback([{ isIntersecting }]);
      }
      observe() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
    const { update } = render(<Controlled />);
    const stage = part('stage')!;
    const arc = part('arc')!;
    expect(arc).not.toHaveAttribute('data-still');
    act(() => map.pause());
    act(() => see(true));
    expect(arc).toHaveAttribute('data-still');
    expect(stage).not.toHaveAttribute('data-started');
    act(() => map.play());
    expect(arc).not.toHaveAttribute('data-still');
    expect(stage).toHaveAttribute('data-started');

    // The other order: in WebKit the map is seen a moment before the effect that pauses it.
    const clock = jest.spyOn(performance, 'now');
    clock.mockReturnValue(1000);
    act(() => map.replay());
    clock.mockReturnValue(1002);
    act(() => map.pause());
    expect(arc).toHaveAttribute('data-still');

    // One that has moved stays in its frame, and one that comes later is complete.
    act(() => map.play());
    clock.mockReturnValue(3000);
    act(() => map.pause());
    expect(arc).not.toHaveAttribute('data-still');
    act(() => map.replay());
    clock.mockReturnValue(3400);
    act(() => map.pause());
    expect(arc).not.toHaveAttribute('data-still');
    update(<Controlled wait={800} />);
    act(() => map.replay());
    clock.mockReturnValue(3800);
    act(() => map.pause());
    expect(arc).toHaveAttribute('data-still');
    act(() => map.play());
    clock.mockReturnValue(5000);
    act(() => map.pause());
    expect(arc).not.toHaveAttribute('data-still');
    update(<Controlled more wait={800} />);
    await act(async () => {});
    expect(parts('arc').map((node) => node.hasAttribute('data-still'))).toEqual([false, true]);
    clock.mockRestore();
    window.IntersectionObserver = original;
  });

  it('does nothing with no map', () => {
    const { unmount } = render(<Controlled />);
    unmount();
    expect(map.playing).toBe(false);
    expect(() => [map.play(), map.pause(), map.replay(), map.highlight('IT')]).not.toThrow();
  });
});

describe('motion', () => {
  it('keeps no layer for a map where nothing moves', () => {
    const { update } = render(
      <DotMap>
        <DotMap.Arc from={milan} to={tokyo} />
      </DotMap>
    );
    expect(part('stage')).not.toHaveAttribute('data-playing');
    update(
      <DotMap>
        <DotMap.Arc from={milan} to={tokyo} animated />
      </DotMap>
    );
    expect(part('stage')).toHaveAttribute('data-playing');
    update(<DotMap />);
    expect(part('stage')).not.toHaveAttribute('data-playing');
  });
});

describe('layout', () => {
  it('measures nothing when an item is only lit', () => {
    const width = jest.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(10);
    const stage = jest.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(900);
    const { update } = render(<Full />);
    expect(width).toHaveBeenCalled();
    width.mockClear();
    hover(get('Italy, 50'));
    leave(get('Italy, 50'));
    act(() => get('Tokyo').focus());
    update(<Full />);
    expect(width).not.toHaveBeenCalled();
    update(
      <Full>
        <DotMap.Marker {...tokyo} label="Another" withLabel />
      </Full>
    );
    expect(width).toHaveBeenCalled();
    width.mockRestore();
    stage.mockRestore();
  });
});

describe('server', () => {
  it('hydrates with no complaint', async () => {
    const error = jest.spyOn(console, 'error').mockImplementation(() => {});
    const tree = <StrictMode>{ui(<Full withLegend />)}</StrictMode>;
    const host = document.createElement('div');
    document.body.append(host);
    host.innerHTML = renderToString(tree);
    expect(host.querySelectorAll('.mantine-DotMap-region')).toHaveLength(2);
    let root: ReturnType<typeof hydrateRoot>;
    await act(async () => {
      root = hydrateRoot(host, tree);
    });
    expect(error).not.toHaveBeenCalled();
    hover(get('Italy, 50'));
    expect(tooltip()).toBe('Italy50');
    act(() => root.unmount());
    host.remove();
    error.mockRestore();
  });
});

describe('accessibility', () => {
  it('has no axe violations', async () => {
    const { container } = render(<Full withLegend />);
    expect((await axe(container)).violations.map((violation) => violation.id)).toEqual([]);
  });
});
