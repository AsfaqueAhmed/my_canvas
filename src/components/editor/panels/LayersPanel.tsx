'use client';

import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { useEditorStore } from '@/lib/editor/store';
import type { SceneObject } from '@/lib/types/project';

function layerLabel(object: SceneObject): string {
  switch (object.type) {
    case 'text':
      return object.text || 'Text';
    case 'shape':
      return object.shape[0].toUpperCase() + object.shape.slice(1);
    case 'icon':
      return `Icon: ${object.libraryIconId}`;
    case 'image':
      return 'Image';
  }
}

export function LayersPanel() {
  const objects = useEditorStore((state) => state.scene.objects);
  const selectedObjectId = useEditorStore((state) => state.selectedObjectId);
  const selectObject = useEditorStore((state) => state.selectObject);
  const removeObject = useEditorStore((state) => state.removeObject);
  const moveObjectZIndex = useEditorStore((state) => state.moveObjectZIndex);

  const layersTopFirst = [...objects].sort((a, b) => b.zIndex - a.zIndex);

  return (
    <div className="w-56 shrink-0 rounded border bg-white p-3 shadow-sm">
      <h2 className="mb-2 text-xs font-semibold uppercase text-gray-500">Layers</h2>
      {layersTopFirst.length === 0 && <p className="text-xs text-gray-400">No objects yet</p>}
      <ul className="flex flex-col gap-1">
        {layersTopFirst.map((object, index) => {
          const isSelected = object.id === selectedObjectId;
          return (
            <li
              key={object.id}
              onClick={() => selectObject(object.id)}
              className={`flex cursor-pointer items-center justify-between rounded px-2 py-1 text-xs ${
                isSelected ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'
              }`}
            >
              <span className="truncate">{layerLabel(object)}</span>
              <span className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={(e) => {
                    e.stopPropagation();
                    moveObjectZIndex(object.id, 'up');
                  }}
                  className="rounded p-0.5 hover:bg-gray-200 disabled:opacity-30"
                  aria-label="Bring forward"
                >
                  <ArrowUp size={12} />
                </button>
                <button
                  type="button"
                  disabled={index === layersTopFirst.length - 1}
                  onClick={(e) => {
                    e.stopPropagation();
                    moveObjectZIndex(object.id, 'down');
                  }}
                  className="rounded p-0.5 hover:bg-gray-200 disabled:opacity-30"
                  aria-label="Send backward"
                >
                  <ArrowDown size={12} />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeObject(object.id);
                  }}
                  className="rounded p-0.5 hover:bg-red-100 hover:text-red-600"
                  aria-label="Delete"
                >
                  <Trash2 size={12} />
                </button>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
