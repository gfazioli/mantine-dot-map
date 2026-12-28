import { DotMap } from '@gfazioli/mantine-dot-map';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { DotMap } from '@gfazioli/mantine-dot-map';

const countries = ['AT', 'NL', 'CU', 'SG', 'MT', 'MU'];

function Demo() {
  return (
    <DotMap ariaLabel="Six small countries">
      {countries.map((code) => (
        <DotMap.Region key={code} code={code} />
      ))}
    </DotMap>
  );
}
`;

const countries = ['AT', 'NL', 'CU', 'SG', 'MT', 'MU'];

function Demo() {
  return (
    <DotMap ariaLabel="Six small countries">
      {countries.map((code) => (
        <DotMap.Region key={code} code={code} />
      ))}
    </DotMap>
  );
}

export const smallCountries: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
