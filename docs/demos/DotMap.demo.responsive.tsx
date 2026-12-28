import { DotMap } from '@gfazioli/mantine-dot-map';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { DotMap } from '@gfazioli/mantine-dot-map';

const lisbon = { lat: 38.72, lng: -9.14 };
const bogota = { lat: 4.71, lng: -74.07 };

function Demo() {
  return (
    <DotMap
      density={96}
      dotSize={{ base: 0.8, sm: 0.6 }}
      markerSize={{ base: 8, sm: 14 }}
      arcWidth={{ base: 1, sm: 2.5 }}
    >
      <DotMap.Arc from={lisbon} to={bogota} />
      <DotMap.Marker {...lisbon} label="Lisbon" withLabel />
      <DotMap.Marker {...bogota} label="Bogotá" withLabel />
    </DotMap>
  );
}
`;

const lisbon = { lat: 38.72, lng: -9.14 };
const bogota = { lat: 4.71, lng: -74.07 };

function Demo() {
  return (
    <DotMap
      density={96}
      dotSize={{ base: 0.8, sm: 0.6 }}
      markerSize={{ base: 8, sm: 14 }}
      arcWidth={{ base: 1, sm: 2.5 }}
    >
      <DotMap.Arc from={lisbon} to={bogota} />
      <DotMap.Marker {...lisbon} label="Lisbon" withLabel />
      <DotMap.Marker {...bogota} label="Bogotá" withLabel />
    </DotMap>
  );
}

export const responsive: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
