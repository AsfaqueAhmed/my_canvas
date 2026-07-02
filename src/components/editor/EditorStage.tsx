'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Layer, Rect, Stage, Transformer } from 'react-konva';
import type Konva from 'konva';
import { useEditorStore } from '@/lib/editor/store';
import { SceneObjectNode } from './SceneObjectNode';

interface EditorStageProps {
  widthPx: number;
  heightPx: number;
}

/**
 * Interactive render of the current Scene (from the Zustand editor store):
 * click to select, drag to move, Konva.Transformer to resize/rotate. Proves
 * object manipulation (M2) on top of the M1 data-model-to-canvas mapping.
 */
export function EditorStage({ widthPx, heightPx }: EditorStageProps) {
  const scene = useEditorStore((state) => state.scene);
  const selectedObjectId = useEditorStore((state) => state.selectedObjectId);
  const selectObject = useEditorStore((state) => state.selectObject);
  const updateObject = useEditorStore((state) => state.updateObject);

  const transformerRef = useRef<Konva.Transformer>(null);
  const nodeRefs = useRef(new Map<string, Konva.Group>());

  const sortedObjects = useMemo(() => [...scene.objects].sort((a, b) => a.zIndex - b.zIndex), [scene.objects]);

  useEffect(() => {
    const transformer = transformerRef.current;
    if (!transformer) return;
    const node = selectedObjectId ? nodeRefs.current.get(selectedObjectId) : null;
    transformer.nodes(node ? [node] : []);
    transformer.getLayer()?.batchDraw();
    // TEMP DEBUG - remove before commit
    (window as unknown as { __transformer?: unknown }).__transformer = transformer;
  }, [selectedObjectId, sortedObjects]);

  function handleStagePointerDown(e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) {
    if (e.target === e.target.getStage()) {
      selectObject(null);
    }
  }

  return (
    <Stage
      width={widthPx}
      height={heightPx}
      onMouseDown={handleStagePointerDown}
      onTouchStart={handleStagePointerDown}
    >
      <Layer>
        <Rect x={0} y={0} width={widthPx} height={heightPx} fill={scene.backgroundColor} listening={false} />
        {sortedObjects.map((object) => (
          <SceneObjectNode
            key={object.id}
            object={object}
            ref={(node) => {
              if (node) nodeRefs.current.set(object.id, node);
              else nodeRefs.current.delete(object.id);
            }}
            onSelect={() => selectObject(object.id)}
            onChange={(patch) => updateObject(object.id, patch)}
          />
        ))}
        <Transformer
          ref={transformerRef}
          rotateEnabled
          flipEnabled={false}
          boundBoxFunc={(oldBox, newBox) => (newBox.width < 20 || newBox.height < 20 ? oldBox : newBox)}
        />
      </Layer>
    </Stage>
  );
}
