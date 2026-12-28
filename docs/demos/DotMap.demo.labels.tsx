import { DotMap } from '@gfazioli/mantine-dot-map';
import { Box, SegmentedControl, Slider, Stack } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { useState } from 'react';

const code = `
import { DotMap } from '@gfazioli/mantine-dot-map';
import { Box, SegmentedControl, Slider, Stack } from '@mantine/core';
import { useState } from 'react';

const cities = [
  { label: 'London', lat: 51.51, lng: -0.13 },
  { label: 'Paris', lat: 48.86, lng: 2.35 },
  { label: 'Berlin', lat: 52.52, lng: 13.4 },
  { label: 'Madrid', lat: 40.42, lng: -3.7 },
  { label: 'Lisbon', lat: 38.72, lng: -9.14 },
  { label: 'Dublin', lat: 53.35, lng: -6.26 },
  { label: 'Rome', lat: 41.9, lng: 12.5 },
  { label: 'Milan', lat: 45.46, lng: 9.19 },
  { label: 'Athens', lat: 37.98, lng: 23.73 },
  { label: 'Warsaw', lat: 52.23, lng: 21.01 },
  { label: 'Stockholm', lat: 59.33, lng: 18.07 },
  { label: 'New York', lat: 40.71, lng: -74.01 },
  { label: 'Lagos', lat: 6.52, lng: 3.38 },
  { label: 'Mumbai', lat: 19.08, lng: 72.88 },
  { label: 'Tokyo', lat: 35.68, lng: 139.69 },
];

function Demo() {
  const [view, setView] = useState<'world' | 'europe'>('world');
  const [width, setWidth] = useState(100);

  return (
    <Stack>
      <Box w={\`\${width}%\`} maw={view === 'europe' ? 560 : undefined} mx="auto">
        <DotMap view={view} markerSize={8} ariaLabel="Cities">
          {cities.map((city) => (
            <DotMap.Marker key={city.label} {...city} withLabel />
          ))}
        </DotMap>
      </Box>
      <SegmentedControl
        value={view}
        onChange={(value) => setView(value as 'world' | 'europe')}
        data={[
          { value: 'world', label: 'World' },
          { value: 'europe', label: 'Europe' },
        ]}
      />
      <Slider value={width} onChange={setWidth} min={40} max={100} label={(value) => \`\${value}%\`} thumbLabel="Width" />
    </Stack>
  );
}
`;

const cities = [
  { label: 'London', lat: 51.51, lng: -0.13 },
  { label: 'Paris', lat: 48.86, lng: 2.35 },
  { label: 'Berlin', lat: 52.52, lng: 13.4 },
  { label: 'Madrid', lat: 40.42, lng: -3.7 },
  { label: 'Lisbon', lat: 38.72, lng: -9.14 },
  { label: 'Dublin', lat: 53.35, lng: -6.26 },
  { label: 'Rome', lat: 41.9, lng: 12.5 },
  { label: 'Milan', lat: 45.46, lng: 9.19 },
  { label: 'Athens', lat: 37.98, lng: 23.73 },
  { label: 'Warsaw', lat: 52.23, lng: 21.01 },
  { label: 'Stockholm', lat: 59.33, lng: 18.07 },
  { label: 'New York', lat: 40.71, lng: -74.01 },
  { label: 'Lagos', lat: 6.52, lng: 3.38 },
  { label: 'Mumbai', lat: 19.08, lng: 72.88 },
  { label: 'Tokyo', lat: 35.68, lng: 139.69 },
];

function Demo() {
  const [view, setView] = useState<'world' | 'europe'>('world');
  const [width, setWidth] = useState(100);

  return (
    <Stack>
      <Box w={`${width}%`} maw={view === 'europe' ? 560 : undefined} mx="auto">
        <DotMap view={view} markerSize={8} ariaLabel="Cities">
          {cities.map((city) => (
            <DotMap.Marker key={city.label} {...city} withLabel />
          ))}
        </DotMap>
      </Box>
      <SegmentedControl
        value={view}
        onChange={(value) => setView(value as 'world' | 'europe')}
        data={[
          { value: 'world', label: 'World' },
          { value: 'europe', label: 'Europe' },
        ]}
      />
      <Slider
        value={width}
        onChange={setWidth}
        min={40}
        max={100}
        label={(value) => `${value}%`}
        thumbLabel="Width"
      />
    </Stack>
  );
}

export const labels: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
