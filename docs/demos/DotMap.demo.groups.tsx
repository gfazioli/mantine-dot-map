import { DotMap } from '@gfazioli/mantine-dot-map';
import { ColorSwatch, Group, Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { DotMap } from '@gfazioli/mantine-dot-map';
import { ColorSwatch, Group, Stack, Text } from '@mantine/core';

const areas = [
  { name: 'Americas', color: 'indigo', codes: ['US', 'CA', 'MX', 'BR', 'AR', 'CL', 'CO', 'PE'] },
  { name: 'Europe', color: 'teal', codes: ['IT', 'FR', 'DE', 'ES', 'PT', 'GB', 'PL', 'SE', 'NO'] },
  { name: 'Asia Pacific', color: 'orange', codes: ['IN', 'JP', 'KR', 'ID', 'AU', 'NZ', 'TH'] },
];

function Demo() {
  return (
    <Stack>
      <DotMap ariaLabel="Sales areas">
        {areas.map((area) =>
          area.codes.map((code) => (
            <DotMap.Region key={code} code={code} color={area.color} tooltip={area.name} />
          ))
        )}
      </DotMap>
      <Group justify="center" gap="lg">
        {areas.map((area) => (
          <Group key={area.name} gap={6}>
            <ColorSwatch size={12} color={\`var(--mantine-color-\${area.color}-filled)\`} />
            <Text size="sm">{area.name}</Text>
          </Group>
        ))}
      </Group>
    </Stack>
  );
}
`;

const areas = [
  { name: 'Americas', color: 'indigo', codes: ['US', 'CA', 'MX', 'BR', 'AR', 'CL', 'CO', 'PE'] },
  { name: 'Europe', color: 'teal', codes: ['IT', 'FR', 'DE', 'ES', 'PT', 'GB', 'PL', 'SE', 'NO'] },
  { name: 'Asia Pacific', color: 'orange', codes: ['IN', 'JP', 'KR', 'ID', 'AU', 'NZ', 'TH'] },
];

function Demo() {
  return (
    <Stack>
      <DotMap ariaLabel="Sales areas">
        {areas.map((area) =>
          area.codes.map((code) => (
            <DotMap.Region key={code} code={code} color={area.color} tooltip={area.name} />
          ))
        )}
      </DotMap>
      <Group justify="center" gap="lg">
        {areas.map((area) => (
          <Group key={area.name} gap={6}>
            <ColorSwatch size={12} color={`var(--mantine-color-${area.color}-filled)`} />
            <Text size="sm">{area.name}</Text>
          </Group>
        ))}
      </Group>
    </Stack>
  );
}

export const groups: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
