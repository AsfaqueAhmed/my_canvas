'use client';

import { forwardRef } from 'react';
import { Group } from 'react-konva';
import type Konva from 'konva';
import type { SceneObject } from '@/lib/types/project';
import { renderObjectContent } from './ObjectRenderers';

interface SceneObjectNodeProps {
  object: SceneObject;
  onSelect: () => void;
  onChange: (patch: Partial<SceneObject>) => void;
}

/**
 * Wraps every object type in a Group positioned/rotated around its visual
 * center (Group.x/y = object center, offsetX/Y = half width/height). This
 * lets one drag/transform handler work uniformly across text/shape/icon/image
 * — each renderer just draws itself at (0,0)-(width,height) inside the Group
 * — instead of every shape needing its own top-left-vs-center coordinate math.
 */
export const SceneObjectNode = forwardRef<Konva.Group, SceneObjectNodeProps>(function SceneObjectNode(
  { object, onSelect, onChange },
  ref,
) {
  const handleDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    const node = e.target;
    onChange({
      x: node.x() - object.width / 2,
      y: node.y() - object.height / 2,
    });
  };

  const handleTransformEnd = (e: Konva.KonvaEventObject<Event>) => {
    const node = e.target;
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();
    const newWidth = Math.max(20, object.width * scaleX);
    const newHeight = Math.max(20, object.height * scaleY);

    node.scaleX(1);
    node.scaleY(1);
    node.offsetX(newWidth / 2);
    node.offsetY(newHeight / 2);

    onChange({
      x: node.x() - newWidth / 2,
      y: node.y() - newHeight / 2,
      width: newWidth,
      height: newHeight,
      rotationDeg: node.rotation(),
    });
  };

  return (
    <Group
      ref={ref}
      x={object.x + object.width / 2}
      y={object.y + object.height / 2}
      offsetX={object.width / 2}
      offsetY={object.height / 2}
      rotation={object.rotationDeg}
      opacity={object.opacity}
      draggable
      onClick={onSelect}
      onTap={onSelect}
      onDragEnd={handleDragEnd}
      onTransformEnd={handleTransformEnd}
    >
      {renderObjectContent(object)}
    </Group>
  );
});
