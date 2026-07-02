'use client';

import { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { staticDemoProjectDimensions } from '@/lib/editor/fixtures';
import { useEditorStore } from '@/lib/editor/store';
import { ObjectLibraryPanel } from '@/components/editor/panels/ObjectLibraryPanel';
import { LayersPanel } from '@/components/editor/panels/LayersPanel';

// Konva touches `window`/`document` at import time, so the Stage can only be
// rendered client-side (see PLAN.md M1: "static scene render").
const EditorStage = dynamic(() => import('@/components/editor/EditorStage').then((m) => m.EditorStage), {
  ssr: false,
  loading: () => <div className="text-sm text-gray-400">Loading editor…</div>,
});

export function ProjectEditorClient() {
  const selectedObjectId = useEditorStore((state) => state.selectedObjectId);
  const removeObject = useEditorStore((state) => state.removeObject);
  const selectObject = useEditorStore((state) => state.selectObject);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedObjectId) {
        e.preventDefault();
        removeObject(selectedObjectId);
      }
      if (e.key === 'Escape') {
        selectObject(null);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedObjectId, removeObject, selectObject]);

  return (
    <div className="flex items-start gap-4">
      <ObjectLibraryPanel />
      <div className="overflow-auto rounded shadow">
        <EditorStage widthPx={staticDemoProjectDimensions.widthPx} heightPx={staticDemoProjectDimensions.heightPx} />
      </div>
      <LayersPanel />
    </div>
  );
}
