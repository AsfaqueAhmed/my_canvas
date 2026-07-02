'use client';

import { Text } from 'react-konva';
import type { TextObject } from '@/lib/types/project';

/** Renders in the parent Group's local coordinate space (0,0)-(width,height); the Group owns x/y/rotation/opacity. */
export function TextObjectRenderer({ object }: { object: TextObject }) {
  return (
    <Text
      width={object.width}
      height={object.height}
      text={object.text}
      fontFamily={object.fontFamily}
      fontSize={object.fontSizePx}
      fontStyle={object.fontWeight === 700 ? 'bold' : 'normal'}
      fill={object.color}
      align={object.align}
    />
  );
}
