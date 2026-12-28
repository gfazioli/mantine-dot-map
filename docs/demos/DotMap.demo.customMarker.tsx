import { DotMap } from '@gfazioli/mantine-dot-map';
import { Led } from '@gfazioli/mantine-led';
import { Avatar } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { DotMap } from '@gfazioli/mantine-dot-map';
import { Led } from '@gfazioli/mantine-led';
import { Avatar } from '@mantine/core';
import '@gfazioli/mantine-led/styles.css';

const people = [
  { label: 'Mara Ellison', lat: 40.71, lng: -74.01, color: 'grape' },
  { label: 'Tomás Reyes', lat: -23.55, lng: -46.63, color: 'teal' },
  { label: 'Aiko Mori', lat: 35.68, lng: 139.69, color: 'orange' },
];

const servers = [
  { label: 'Frankfurt', lat: 50.11, lng: 8.68, color: 'lime', status: 'Online' },
  { label: 'Mumbai', lat: 19.08, lng: 72.88, color: 'lime', status: 'Online' },
  { label: 'Sydney', lat: -33.87, lng: 151.21, color: 'red', status: 'Offline' },
];

function Demo() {
  return (
    <DotMap ariaLabel="People and servers">
      {people.map(({ color, ...person }) => (
        <DotMap.Marker key={person.label} {...person}>
          <Avatar name={person.label} color={color} size="md" variant="filled" />
        </DotMap.Marker>
      ))}
      {servers.map(({ color, status, ...server }) => (
        <DotMap.Marker key={server.label} {...server} tooltip={status} withLabel>
          <Led color={color} size="sm" />
        </DotMap.Marker>
      ))}
    </DotMap>
  );
}
`;

const people = [
  { label: 'Mara Ellison', lat: 40.71, lng: -74.01, color: 'grape' },
  { label: 'Tomás Reyes', lat: -23.55, lng: -46.63, color: 'teal' },
  { label: 'Aiko Mori', lat: 35.68, lng: 139.69, color: 'orange' },
];

const servers = [
  { label: 'Frankfurt', lat: 50.11, lng: 8.68, color: 'lime', status: 'Online' },
  { label: 'Mumbai', lat: 19.08, lng: 72.88, color: 'lime', status: 'Online' },
  { label: 'Sydney', lat: -33.87, lng: 151.21, color: 'red', status: 'Offline' },
];

function Demo() {
  return (
    <DotMap ariaLabel="People and servers">
      {people.map(({ color, ...person }) => (
        <DotMap.Marker key={person.label} {...person}>
          <Avatar name={person.label} color={color} size="md" variant="filled" />
        </DotMap.Marker>
      ))}
      {servers.map(({ color, status, ...server }) => (
        <DotMap.Marker key={server.label} {...server} tooltip={status} withLabel>
          <Led color={color} size="sm" />
        </DotMap.Marker>
      ))}
    </DotMap>
  );
}

export const customMarker: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
