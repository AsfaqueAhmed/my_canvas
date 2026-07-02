'use client';

import { Star } from 'react-konva';
import type { IconObject } from '@/lib/types/project';

/**
 * Bundled SVG icon/character library lands in M7 (see PLAN.md). Until then,
 * icons render as a placeholder star so the object-type dispatch and layout
 * (position/size/rotation/zIndex) can be exercised end-to-end.
 *
 * Renders in the parent Group's local coordinate space (0,0)-(width,height); the Group owns x/y/rotation/opacity.
 */
export function IconObjectRenderer({ object }: { object: IconObject }) {
  const radius = Math.min(object.width, object.height) / 2;
  return (
    <Star
      x={object.width / 2}
      y={object.height / 2}
      numPoints={5}
      innerRadius={radius * 0.5}
      outerRadius={radius}
      fill={object.fill ?? '#94a3b8'}
    />
  );
}
