import { DotMap, useDotMap } from '@gfazioli/mantine-dot-map';
import { Button, Group, Stack } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { useState } from 'react';

const code = `
import { DotMap, useDotMap } from '@gfazioli/mantine-dot-map';
import { Button, Group, Stack } from '@mantine/core';
import { useState } from 'react';

const milan = { lat: 45.46, lng: 9.19 };

const cities = [
  { label: 'New York', lat: 40.71, lng: -74.01 },
  { label: 'São Paulo', lat: -23.55, lng: -46.63 },
  { label: 'Cape Town', lat: -33.92, lng: 18.42 },
  { label: 'Dubai', lat: 25.2, lng: 55.27 },
  { label: 'Singapore', lat: 1.35, lng: 103.82 },
  { label: 'Tokyo', lat: 35.68, lng: 139.69 },
];

function Demo() {
  const map = useDotMap();
  const [playing, setPlaying] = useState(true);

  const toggle = () => {
    if (playing) {
      map.pause();
    } else {
      map.play();
    }
    setPlaying(!playing);
  };

  return (
    <Stack>
      <DotMap controller={map} ariaLabel="Routes from Milan to six cities">
        {cities.map((city, index) => (
          <DotMap.Arc key={city.label} from={milan} to={city} animated delay={index * 260} />
        ))}
        <DotMap.Marker {...milan} label="Milan" withLabel pulse />
        {cities.map((city) => (
          <DotMap.Marker key={city.label} {...city} withLabel />
        ))}
      </DotMap>
      <Group justify="center">
        <Button variant="default" size="xs" onClick={toggle}>
          {playing ? 'Pause' : 'Play'}
        </Button>
      </Group>
    </Stack>
  );
}
`;

const milan = { lat: 45.46, lng: 9.19 };

const cities = [
  { label: 'New York', lat: 40.71, lng: -74.01 },
  { label: 'São Paulo', lat: -23.55, lng: -46.63 },
  { label: 'Cape Town', lat: -33.92, lng: 18.42 },
  { label: 'Dubai', lat: 25.2, lng: 55.27 },
  { label: 'Singapore', lat: 1.35, lng: 103.82 },
  { label: 'Tokyo', lat: 35.68, lng: 139.69 },
];

function Demo() {
  const map = useDotMap();
  const [playing, setPlaying] = useState(true);

  const toggle = () => {
    if (playing) {
      map.pause();
    } else {
      map.play();
    }
    setPlaying(!playing);
  };

  return (
    <Stack>
      <DotMap controller={map} ariaLabel="Routes from Milan to six cities">
        {cities.map((city, index) => (
          <DotMap.Arc key={city.label} from={milan} to={city} animated delay={index * 260} />
        ))}
        <DotMap.Marker {...milan} label="Milan" withLabel pulse />
        {cities.map((city) => (
          <DotMap.Marker key={city.label} {...city} withLabel />
        ))}
      </DotMap>
      <Group justify="center">
        <Button variant="default" size="xs" onClick={toggle}>
          {playing ? 'Pause' : 'Play'}
        </Button>
      </Group>
    </Stack>
  );
}

export const hero: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
