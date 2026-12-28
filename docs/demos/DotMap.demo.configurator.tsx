import { DotMap } from '@gfazioli/mantine-dot-map';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { DotMap } from '@gfazioli/mantine-dot-map';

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

function Demo() {
  return (
    <DotMap domain={[0, 31200]} scale={Math.sqrt}{{props}}>
      {visitors.map(({ code, value }) => (
        <DotMap.Region key={code} code={code} value={value} />
      ))}
    </DotMap>
  );
}
`;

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

function Demo(props: any) {
  return (
    <DotMap domain={[0, 31200]} scale={Math.sqrt} {...props}>
      {visitors.map(({ code, value }) => (
        <DotMap.Region key={code} code={code} value={value} />
      ))}
    </DotMap>
  );
}

export const configurator: MantineDemo = {
  type: 'configurator',
  component: Demo,
  code,
  controls: [
    {
      type: 'select',
      prop: 'view',
      initialValue: 'world',
      libraryValue: 'world',
      data: [
        { value: 'world', label: 'World' },
        { value: 'europe', label: 'Europe' },
        { value: 'asia', label: 'Asia' },
        { value: 'africa', label: 'Africa' },
        { value: 'north-america', label: 'North America' },
        { value: 'south-america', label: 'South America' },
        { value: 'oceania', label: 'Oceania' },
      ],
    },
    {
      type: 'segmented',
      prop: 'dotShape',
      initialValue: 'circle',
      libraryValue: 'circle',
      data: [
        { value: 'circle', label: 'Circle' },
        { value: 'square', label: 'Square' },
        { value: 'diamond', label: 'Diamond' },
      ],
    },
    {
      type: 'select',
      prop: 'projection',
      initialValue: 'equirectangular',
      libraryValue: 'equirectangular',
      data: [
        { value: 'equirectangular', label: 'Equirectangular' },
        { value: 'mercator', label: 'Mercator' },
      ],
    },
    {
      type: 'number',
      prop: 'density',
      initialValue: 144,
      libraryValue: 144,
      min: 60,
      max: 240,
      step: 12,
    },
    {
      type: 'number',
      prop: 'dotSize',
      initialValue: 0.62,
      libraryValue: 0.62,
      min: 0.2,
      max: 1,
      step: 0.05,
    },
    { type: 'color', prop: 'color', initialValue: 'blue', libraryValue: 'blue' },
    { type: 'boolean', prop: 'withLegend', initialValue: false, libraryValue: false },
  ],
};
