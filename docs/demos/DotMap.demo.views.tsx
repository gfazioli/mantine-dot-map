import { DotMap, type DotMapViewName } from '@gfazioli/mantine-dot-map';
import { SimpleGrid, Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { DotMap, type DotMapViewName } from '@gfazioli/mantine-dot-map';
import { SimpleGrid, Stack, Text } from '@mantine/core';

const continents: { view: DotMapViewName; title: string; code: string }[] = [
  { view: 'europe', title: 'Europe', code: 'IT' },
  { view: 'africa', title: 'Africa', code: 'KE' },
  { view: 'asia', title: 'Asia', code: 'JP' },
  { view: 'north-america', title: 'North America', code: 'MX' },
  { view: 'south-america', title: 'South America', code: 'BR' },
  { view: 'oceania', title: 'Oceania', code: 'NZ' },
];

function Demo() {
  return (
    <SimpleGrid cols={{ base: 1, xs: 2, sm: 3 }} spacing="xl">
      {continents.map(({ view, title, code }) => (
        <Stack key={view} justify="space-between" gap="xs">
          <DotMap view={view} density={64} ariaLabel={title} maw={220} mx="auto">
            <DotMap.Region code={code} />
          </DotMap>
          <Text ta="center" size="sm">
            {title}
          </Text>
        </Stack>
      ))}
    </SimpleGrid>
  );
}
`;

const continents: { view: DotMapViewName; title: string; code: string }[] = [
  { view: 'europe', title: 'Europe', code: 'IT' },
  { view: 'africa', title: 'Africa', code: 'KE' },
  { view: 'asia', title: 'Asia', code: 'JP' },
  { view: 'north-america', title: 'North America', code: 'MX' },
  { view: 'south-america', title: 'South America', code: 'BR' },
  { view: 'oceania', title: 'Oceania', code: 'NZ' },
];

function Demo() {
  return (
    <SimpleGrid cols={{ base: 1, xs: 2, sm: 3 }} spacing="xl">
      {continents.map(({ view, title, code }) => (
        <Stack key={view} justify="space-between" gap="xs">
          <DotMap view={view} density={64} ariaLabel={title} maw={220} mx="auto">
            <DotMap.Region code={code} />
          </DotMap>
          <Text ta="center" size="sm">
            {title}
          </Text>
        </Stack>
      ))}
    </SimpleGrid>
  );
}

export const views: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
