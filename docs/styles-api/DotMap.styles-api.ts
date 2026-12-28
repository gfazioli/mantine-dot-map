import type { DotMapFactory } from '@gfazioli/mantine-dot-map';
import type { StylesApiData } from '../components/styles-api.types';

export const DotMapStylesApi: StylesApiData<DotMapFactory> = {
  selectors: {
    root: 'Root element',
    stage: 'The map itself, which keeps its proportions at any width',
    land: 'The dots of the land',
    region: 'DotMap.Region root, a layer as large as the map',
    regionDots: 'The dots of a region, and those of the legend',
    arc: 'DotMap.Arc root, a layer as large as the map',
    arcLine: 'The line of an arc, whose stroke is a gradient',
    arcTraveler: 'The light that travels along an animated arc, and its tail',
    arcLanding: 'The ring that opens where an animated arc lands',
    marker: 'DotMap.Marker root, the target of the pointer. It is at least 24px wide',
    markerDot: 'The dot of a marker, or what `children` puts in its place',
    pulse: 'The two rings of a marker with `pulse`',
    label:
      'Label of a marker. Its place is set by the map, so change neither its `position` nor its `translate`',
    tooltip: 'The tooltip of the regions and the markers',
    legend: 'The scale of the values under the map',
    legendScale: 'The dots of the legend',
  },

  vars: {
    root: {
      '--dot-map-dot-size': 'Size of a dot, as a share of the space it has',
      '--dot-map-marker-size': 'Diameter of the markers',
      '--dot-map-arc-width': 'Width of the arcs in px, a number with no unit',
      '--dot-map-color': 'The color the strong one is made from',
      '--dot-map-land': 'Color of the land',
      '--dot-map-strong': 'Color of the arcs, the markers and the top of the scale',
    },
  },

  modifiers: [
    { modifier: 'data-shape', selector: 'root', value: 'Value of `dotShape`' },
    { modifier: 'data-started', selector: 'stage', condition: 'The motion has started' },
    {
      modifier: 'data-still',
      selector: 'stage',
      condition: 'The controller paused the map before anything moved',
    },
    {
      modifier: 'data-paused',
      selector: 'stage',
      condition: 'The map is paused by its controller, or off the screen',
    },
    {
      modifier: 'data-active',
      selector: ['region', 'marker'],
      condition: 'The pointer or the keyboard is on it, or the controller lights it',
    },
    { modifier: 'data-few', selector: 'region', condition: 'It has one or two dots' },
    {
      modifier: 'data-color',
      selector: ['region', 'arc', 'marker'],
      condition: '`color` prop is set on it',
    },
    { modifier: 'data-animated', selector: 'arc', condition: '`animated` prop is set' },
    {
      modifier: 'data-part',
      selector: 'arcTraveler',
      value: '`head` | `tail`',
    },
    { modifier: 'data-pulse', selector: 'marker', condition: '`pulse` prop is set' },
    { modifier: 'data-custom', selector: 'marker', condition: 'It has `children`' },
    {
      modifier: 'data-side',
      selector: 'label',
      value: 'The side the label is on. Without it the label is hidden',
    },
  ],
};
