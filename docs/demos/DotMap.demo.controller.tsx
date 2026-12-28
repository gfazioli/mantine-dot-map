import { DotMap, useDotMap } from '@gfazioli/mantine-dot-map';
import { Button, Group, Stack } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { DotMap, useDotMap } from '@gfazioli/mantine-dot-map';
import { Button, Group, Stack } from '@mantine/core';

const rome = { lat: 41.9, lng: 12.5 };
const nairobi = { lat: -1.29, lng: 36.82 };

function Demo() {
  const map = useDotMap();

  return (
    <Stack>
      <DotMap controller={map}>
        <DotMap.Region code="BR" value={0.5} />
        <DotMap.Arc from={rome} to={nairobi} animated />
        <DotMap.Marker {...rome} label="Rome" pulse />
        <DotMap.Marker {...nairobi} label="Nairobi" />
      </DotMap>
      <Group justify="center" gap="xs">
        <Button variant="default" onClick={map.play}>
          Play
        </Button>
        <Button variant="default" onClick={map.pause}>
          Pause
        </Button>
        <Button variant="default" onClick={map.replay}>
          Replay
        </Button>
        <Button variant="default" onClick={() => map.highlight('BR')}>
          Light Brazil
        </Button>
        <Button variant="default" onClick={() => map.highlight('Nairobi')}>
          Light Nairobi
        </Button>
        <Button variant="default" onClick={() => map.highlight(null)}>
          Light nothing
        </Button>
      </Group>
    </Stack>
  );
}
`;

const rome = { lat: 41.9, lng: 12.5 };
const nairobi = { lat: -1.29, lng: 36.82 };

function Demo() {
  const map = useDotMap();

  return (
    <Stack>
      <DotMap controller={map}>
        <DotMap.Region code="BR" value={0.5} />
        <DotMap.Arc from={rome} to={nairobi} animated />
        <DotMap.Marker {...rome} label="Rome" pulse />
        <DotMap.Marker {...nairobi} label="Nairobi" />
      </DotMap>
      <Group justify="center" gap="xs">
        <Button variant="default" onClick={map.play}>
          Play
        </Button>
        <Button variant="default" onClick={map.pause}>
          Pause
        </Button>
        <Button variant="default" onClick={map.replay}>
          Replay
        </Button>
        <Button variant="default" onClick={() => map.highlight('BR')}>
          Light Brazil
        </Button>
        <Button variant="default" onClick={() => map.highlight('Nairobi')}>
          Light Nairobi
        </Button>
        <Button variant="default" onClick={() => map.highlight(null)}>
          Light nothing
        </Button>
      </Group>
    </Stack>
  );
}

export const controller: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
