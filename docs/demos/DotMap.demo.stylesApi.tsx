import { DotMap } from '@gfazioli/mantine-dot-map';
import { MantineDemo } from '@mantinex/demo';
import { DotMapStylesApi } from '../styles-api/DotMap.styles-api';

const code = `
import { DotMap } from '@gfazioli/mantine-dot-map';

const milan = { lat: 45.46, lng: 9.19 };
const newYork = { lat: 40.71, lng: -74.01 };

function Demo() {
  return (
    <DotMap withLegend{{props}}>
      <DotMap.Region code="BR" value={0.8} />
      <DotMap.Region code="AU" value={0.4} />
      <DotMap.Arc from={milan} to={newYork} animated />
      <DotMap.Marker {...milan} label="Milan" withLabel pulse />
      <DotMap.Marker {...newYork} label="New York" withLabel />
    </DotMap>
  );
}
`;

const milan = { lat: 45.46, lng: 9.19 };
const newYork = { lat: 40.71, lng: -74.01 };

function Demo(props: any) {
  return (
    <DotMap withLegend {...props}>
      <DotMap.Region code="BR" value={0.8} />
      <DotMap.Region code="AU" value={0.4} />
      <DotMap.Arc from={milan} to={newYork} animated />
      <DotMap.Marker {...milan} label="Milan" withLabel pulse />
      <DotMap.Marker {...newYork} label="New York" withLabel />
    </DotMap>
  );
}

export const stylesApi: MantineDemo = {
  type: 'styles-api',
  component: Demo,
  code,
  data: DotMapStylesApi,
};
