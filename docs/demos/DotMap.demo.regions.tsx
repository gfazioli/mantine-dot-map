import { DotMap, useDotMap } from '@gfazioli/mantine-dot-map';
import { Grid, Table } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { useState } from 'react';

const code = `
import { DotMap, useDotMap } from '@gfazioli/mantine-dot-map';
import { Grid, Table } from '@mantine/core';
import { useState } from 'react';

// Sample data
const visitors = [
  { code: 'US', value: 31200 },
  { code: 'IN', value: 14800 },
  { code: 'DE', value: 12100 },
  { code: 'IT', value: 11400 },
  { code: 'BR', value: 9300 },
  { code: 'GB', value: 8800 },
  { code: 'FR', value: 8100 },
  { code: 'JP', value: 6900 },
  { code: 'NL', value: 6600 },
  { code: 'CA', value: 6200 },
  { code: 'ES', value: 5400 },
  { code: 'CN', value: 5100 },
  { code: 'AT', value: 4700 },
  { code: 'AU', value: 4300 },
  { code: 'MX', value: 3100 },
  { code: 'ZA', value: 1500 },
];

const names = new Intl.DisplayNames('en', { type: 'region' });

function Demo() {
  const map = useDotMap();
  const [country, setCountry] = useState<string | null>(null);

  return (
    <Grid align="center">
      <Grid.Col span={{ base: 12, sm: 8 }}>
        <DotMap
          controller={map}
          ariaLabel="Visitors by country"
          domain={[0, 31200]}
          scale={Math.sqrt}
          valueFormatter={(value) => \`\${value.toLocaleString('en')} visitors\`}
          withLegend
        >
          {visitors.map(({ code, value }) => (
            <DotMap.Region
              key={code}
              code={code}
              value={value}
              onMouseEnter={() => setCountry(code)}
              onMouseLeave={() => setCountry(null)}
            />
          ))}
        </DotMap>
      </Grid.Col>
      <Grid.Col span={{ base: 12, sm: 4 }}>
        <Table verticalSpacing={4} fz="sm">
          <Table.Tbody>
            {visitors.slice(0, 10).map(({ code, value }) => (
              <Table.Tr
                key={code}
                bg={code === country ? 'var(--mantine-color-default-hover)' : undefined}
                onMouseEnter={() => map.highlight(code)}
                onMouseLeave={() => map.highlight(null)}
              >
                <Table.Td>{names.of(code)}</Table.Td>
                <Table.Td ta="right">{value.toLocaleString('en')}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Grid.Col>
    </Grid>
  );
}
`;

// Sample data
const visitors = [
  { code: 'US', value: 31200 },
  { code: 'IN', value: 14800 },
  { code: 'DE', value: 12100 },
  { code: 'IT', value: 11400 },
  { code: 'BR', value: 9300 },
  { code: 'GB', value: 8800 },
  { code: 'FR', value: 8100 },
  { code: 'JP', value: 6900 },
  { code: 'NL', value: 6600 },
  { code: 'CA', value: 6200 },
  { code: 'ES', value: 5400 },
  { code: 'CN', value: 5100 },
  { code: 'AT', value: 4700 },
  { code: 'AU', value: 4300 },
  { code: 'MX', value: 3100 },
  { code: 'ZA', value: 1500 },
];

const names = new Intl.DisplayNames('en', { type: 'region' });

function Demo() {
  const map = useDotMap();
  const [country, setCountry] = useState<string | null>(null);

  return (
    <Grid align="center">
      <Grid.Col span={{ base: 12, sm: 8 }}>
        <DotMap
          controller={map}
          ariaLabel="Visitors by country"
          domain={[0, 31200]}
          scale={Math.sqrt}
          valueFormatter={(value) => `${value.toLocaleString('en')} visitors`}
          withLegend
        >
          {visitors.map(({ code, value }) => (
            <DotMap.Region
              key={code}
              code={code}
              value={value}
              onMouseEnter={() => setCountry(code)}
              onMouseLeave={() => setCountry(null)}
            />
          ))}
        </DotMap>
      </Grid.Col>
      <Grid.Col span={{ base: 12, sm: 4 }}>
        <Table verticalSpacing={4} fz="sm">
          <Table.Tbody>
            {visitors.slice(0, 10).map(({ code, value }) => (
              <Table.Tr
                key={code}
                bg={code === country ? 'var(--mantine-color-default-hover)' : undefined}
                onMouseEnter={() => map.highlight(code)}
                onMouseLeave={() => map.highlight(null)}
              >
                <Table.Td>{names.of(code)}</Table.Td>
                <Table.Td ta="right">{value.toLocaleString('en')}</Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Grid.Col>
    </Grid>
  );
}

export const regions: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
