import { DotMap } from '@gfazioli/mantine-dot-map';
import { Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { useState } from 'react';

const code = `
import { DotMap } from '@gfazioli/mantine-dot-map';
import { Stack, Text } from '@mantine/core';
import { useState } from 'react';

// Sample data
const offices = [
  { label: 'Milan', lat: 45.46, lng: 9.19, team: 'Headquarters, 42 people' },
  { label: 'New York', lat: 40.71, lng: -74.01, team: 'Sales, 18 people' },
  { label: 'Tokyo', lat: 35.68, lng: 139.69, team: 'Studio, 11 people' },
  { label: 'São Paulo', lat: -23.55, lng: -46.63, team: 'Support, 9 people' },
  { label: 'Sydney', lat: -33.87, lng: 151.21, team: 'Support, 6 people' },
];

function Demo() {
  const [office, setOffice] = useState(offices[0]);

  return (
    <Stack>
      <DotMap ariaLabel="Offices">
        {offices.map(({ team, ...place }) => (
          <DotMap.Marker
            key={place.label}
            {...place}
            tooltip={team}
            withLabel
            pulse={place.label === office.label}
            aria-pressed={place.label === office.label}
            onClick={() => setOffice({ team, ...place })}
          />
        ))}
      </DotMap>
      <Text ta="center" size="sm">
        {office.label}: {office.team}
      </Text>
    </Stack>
  );
}
`;

// Sample data
const offices = [
  { label: 'Milan', lat: 45.46, lng: 9.19, team: 'Headquarters, 42 people' },
  { label: 'New York', lat: 40.71, lng: -74.01, team: 'Sales, 18 people' },
  { label: 'Tokyo', lat: 35.68, lng: 139.69, team: 'Studio, 11 people' },
  { label: 'São Paulo', lat: -23.55, lng: -46.63, team: 'Support, 9 people' },
  { label: 'Sydney', lat: -33.87, lng: 151.21, team: 'Support, 6 people' },
];

function Demo() {
  const [office, setOffice] = useState(offices[0]);

  return (
    <Stack>
      <DotMap ariaLabel="Offices">
        {offices.map(({ team, ...place }) => (
          <DotMap.Marker
            key={place.label}
            {...place}
            tooltip={team}
            withLabel
            pulse={place.label === office.label}
            aria-pressed={place.label === office.label}
            onClick={() => setOffice({ team, ...place })}
          />
        ))}
      </DotMap>
      <Text ta="center" size="sm">
        {office.label}: {office.team}
      </Text>
    </Stack>
  );
}

export const markers: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
