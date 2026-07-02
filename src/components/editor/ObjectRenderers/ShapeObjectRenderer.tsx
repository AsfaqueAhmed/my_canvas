'use client';

import { Ellipse, Line, Rect } from 'react-konva';
import type { ShapeObject } from '@/lib/types/project';

/** Renders in the parent Group's local coordinate space (0,0)-(width,height); the Group owns x/y/rotation/opacity. */
export function ShapeObjectRenderer({ object }: { object: ShapeObject }) {
  const common = {
    fill: object.fill,
    stroke: object.stroke,
    strokeWidth: object.strokeWidth,
  };

  switch (object.shape) {
    case 'rectangle':
      return <Rect width={object.width} height={object.height} cornerRadius={object.cornerRadius} {...common} />;
    case 'ellipse':
      return (
        <Ellipse x={object.width / 2} y={object.height / 2} radiusX={object.width / 2} radiusY={object.height / 2} {...common} />
      );
    case 'line':
      return <Line points={[0, object.height / 2, object.width, object.height / 2]} {...common} />;
  }
}
