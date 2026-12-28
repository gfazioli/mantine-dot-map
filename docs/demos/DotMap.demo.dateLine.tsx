import { DotMap } from '@gfazioli/mantine-dot-map';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { DotMap } from '@gfazioli/mantine-dot-map';

const tokyo = { lat: 35.68, lng: 139.69 };
const cities = [
  { label: 'San Francisco', lat: 37.77, lng: -122.42 },
  { label: 'Santiago', lat: -33.45, lng: -70.67 },
  { label: 'Mumbai', lat: 19.08, lng: 72.88 },
];

function Demo() {
  return (
    <DotMap color="orange" ariaLabel="Routes from Tokyo">
      {cities.map((city, index) => (
        <DotMap.Arc key={city.label} from={tokyo} to={city} animated delay={index * 300} />
      ))}
      <DotMap.Marker {...tokyo} label="Tokyo" withLabel />
      {cities.map((city) => (
        <DotMap.Marker key={city.label} {...city} withLabel />
      ))}
    </DotMap>
  );
}
`;

const tokyo = { lat: 35.68, lng: 139.69 };
const cities = [
  { label: 'San Francisco', lat: 37.77, lng: -122.42 },
  { label: 'Santiago', lat: -33.45, lng: -70.67 },
  { label: 'Mumbai', lat: 19.08, lng: 72.88 },
];

function Demo() {
  return (
    <DotMap color="orange" ariaLabel="Routes from Tokyo">
      {cities.map((city, index) => (
        <DotMap.Arc key={city.label} from={tokyo} to={city} animated delay={index * 300} />
      ))}
      <DotMap.Marker {...tokyo} label="Tokyo" withLabel />
      {cities.map((city) => (
        <DotMap.Marker key={city.label} {...city} withLabel />
      ))}
    </DotMap>
  );
}

export const dateLine: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
