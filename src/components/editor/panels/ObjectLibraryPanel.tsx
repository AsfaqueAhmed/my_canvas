'use client';

import { Circle, Minus, Square, Star, Type } from 'lucide-react';
import { useEditorStore } from '@/lib/editor/store';
import {
  createEllipseObject,
  createIconObject,
  createLineObject,
  createRectangleObject,
  createTextObject,
} from '@/lib/editor/objectFactories';
import type { SceneObject } from '@/lib/types/project';

const LIBRARY_ITEMS: { label: string; icon: typeof Type; create: () => SceneObject }[] = [
  { label: 'Text', icon: Type, create: createTextObject },
  { label: 'Rectangle', icon: Square, create: createRectangleObject },
  { label: 'Ellipse', icon: Circle, create: createEllipseObject },
  { label: 'Line', icon: Minus, create: createLineObject },
  { label: 'Icon', icon: Star, create: createIconObject },
];

export function ObjectLibraryPanel() {
  const addObject = useEditorStore((state) => state.addObject);

  return (
    <div className="w-48 shrink-0 rounded border bg-white p-3 shadow-sm">
      <h2 className="mb-2 text-xs font-semibold uppercase text-gray-500">Add object</h2>
      <div className="grid grid-cols-2 gap-2">
        {LIBRARY_ITEMS.map(({ label, icon: Icon, create }) => (
          <button
            key={label}
            type="button"
            onClick={() => addObject(create())}
            className="flex flex-col items-center gap-1 rounded border border-gray-200 p-2 text-xs text-gray-700 hover:border-blue-400 hover:bg-blue-50"
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
