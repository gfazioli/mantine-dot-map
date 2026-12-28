import { Box, Button, Stack } from '@mantine/core';
import React, { useState } from 'react';
import { DotMap, useDotMap } from './index';

export default { title: 'DotMap' };

const milan = { lat: 45.46, lng: 9.19 };
const tokyo = { lat: 35.68, lng: 139.69 };
const cities = [
  { label: 'New York', lat: 40.71, lng: -74.01 },
  { label: 'São Paulo', lat: -23.55, lng: -46.63 },
  { label: 'Cape Town', lat: -33.92, lng: 18.42 },
  { label: 'Singapore', lat: 1.35, lng: 103.82 },
];

export function Routes() {
  const map = useDotMap();
  return (
    <Box p={40}>
      <DotMap controller={map}>
        {cities.map((city, i) => (
          <DotMap.Arc key={city.label} from={milan} to={city} animated delay={i * 260} />
        ))}
        <DotMap.Marker {...milan} label="Milan" withLabel pulse />
        {cities.map((city) => (
          <DotMap.Marker key={city.label} {...city} withLabel />
        ))}
      </DotMap>
      <Button onClick={map.pause}>Pause</Button>
      <Button onClick={map.play}>Play</Button>
      <Button onClick={map.replay}>Replay</Button>
    </Box>
  );
}

export function Values() {
  return (
    <Box p={40}>
      <DotMap domain={[0, 100]} withLegend>
        <DotMap.Region code="US" value={100} />
        <DotMap.Region code="IT" value={60} onClick={() => {}} />
        <DotMap.Region code="AT" value={40} />
        <DotMap.Region code="BR" value={0} />
      </DotMap>
    </Box>
  );
}

export function DateLine() {
  return (
    <Box p={40}>
      <DotMap>
        <DotMap.Arc from={tokyo} to={{ lat: 37.77, lng: -122.42 }} animated />
      </DotMap>
    </Box>
  );
}

export function EveryView() {
  return (
    <Stack p={40} maw={500}>
      {(['europe', 'asia', 'africa', 'north-america', 'south-america', 'oceania'] as const).map(
        (view) => (
          <DotMap key={view} view={view} />
        )
      )}
    </Stack>
  );
}

export function Italy() {
  return (
    <Box p={40} maw={400}>
      <DotMap view={{ west: 6, south: 36, east: 19, north: 47.5 }} dotShape="square">
        <DotMap.Region code="IT" />
      </DotMap>
    </Box>
  );
}

export function ItemsComeAndGo() {
  const [count, setCount] = useState(2);
  return (
    <Box p={40}>
      <DotMap>
        {cities.slice(0, count).map((city) => (
          <DotMap.Marker key={city.label} {...city} withLabel pulse />
        ))}
      </DotMap>
      <Button onClick={() => setCount((current) => (current % cities.length) + 1)}>Change</Button>
    </Box>
  );
}
