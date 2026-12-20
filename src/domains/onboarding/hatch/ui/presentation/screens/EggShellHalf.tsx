// ponytail: the bottom half of the hatched shell, left beside the cub on H4 (prototype `eggHalfArt()` + `.shell`).
import React, { useMemo } from 'react';
import { View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { SV } from '../art/icons';
import { eggBodyXml, ZIG } from '../art/eggArt';

const VIEWBOX = '0 2 100 66';
const WIDTH = 62;

const shellXml = (c: string): string =>
  SV(
    `<defs><clipPath id="hb"><polygon points="0 62 ${ZIG} 100 58 100 124 0 124"/></clipPath></defs>` +
      `<g transform="translate(0 -56)"><g clip-path="url(#hb)">${eggBodyXml(c)}</g></g>`,
    VIEWBOX,
  );

export function EggShellHalf({ color }: { color: string }): React.JSX.Element {
  const xml = useMemo(() => shellXml(color), [color]);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: '16%', bottom: 18, width: WIDTH, opacity: 0.95 }}>
      <SvgXml xml={xml} width={WIDTH} height={(WIDTH * 66) / 100} />
    </View>
  );
}
