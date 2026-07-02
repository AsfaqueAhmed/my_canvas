'use client';

import { create } from 'zustand';
import type { Scene, SceneObject } from '@/lib/types/project';
import { staticDemoScene } from './fixtures';

/**
 * Keeps zIndex values compact (0..n-1) and consistent with sort order after
 * any add/remove/reorder, so the layers panel and stage stacking never drift.
 */
function reindexZIndex(objects: SceneObject[]): SceneObject[] {
  return [...objects]
    .sort((a, b) => a.zIndex - b.zIndex)
    .map((object, index) => ({ ...object, zIndex: index }));
}

interface EditorState {
  scene: Scene;
  selectedObjectId: string | null;
  selectObject: (id: string | null) => void;
  addObject: (object: SceneObject) => void;
  updateObject: (id: string, patch: Partial<SceneObject>) => void;
  removeObject: (id: string) => void;
  moveObjectZIndex: (id: string, direction: 'up' | 'down') => void;
}

/**
 * M2 scope is local/Zustand state only — no API persistence yet (that's M6).
 * Seeded from the M1 fixture so the editor still has something to render.
 */
export const useEditorStore = create<EditorState>((set) => ({
  scene: staticDemoScene,
  selectedObjectId: null,

  selectObject: (id) => set({ selectedObjectId: id }),

  addObject: (object) =>
    set((state) => {
      const withZIndex = { ...object, zIndex: state.scene.objects.length };
      return {
        scene: { ...state.scene, objects: reindexZIndex([...state.scene.objects, withZIndex]) },
        selectedObjectId: object.id,
      };
    }),

  updateObject: (id, patch) =>
    set((state) => ({
      scene: {
        ...state.scene,
        objects: state.scene.objects.map((object) =>
          object.id === id ? ({ ...object, ...patch } as SceneObject) : object,
        ),
      },
    })),

  removeObject: (id) =>
    set((state) => ({
      scene: { ...state.scene, objects: reindexZIndex(state.scene.objects.filter((object) => object.id !== id)) },
      selectedObjectId: state.selectedObjectId === id ? null : state.selectedObjectId,
    })),

  moveObjectZIndex: (id, direction) =>
    set((state) => {
      const sorted = [...state.scene.objects].sort((a, b) => a.zIndex - b.zIndex);
      const index = sorted.findIndex((object) => object.id === id);
      const swapWith = direction === 'up' ? index + 1 : index - 1;
      if (index === -1 || swapWith < 0 || swapWith >= sorted.length) return state;
      [sorted[index], sorted[swapWith]] = [sorted[swapWith], sorted[index]];
      return { scene: { ...state.scene, objects: reindexZIndex(sorted) } };
    }),
}));
