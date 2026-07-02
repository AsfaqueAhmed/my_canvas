import { createDefaultAnimationConfig, type IconObject, type ShapeObject, type TextObject } from '@/lib/types/project';

// Small jitter so repeated "add" clicks don't stack objects exactly on top of each other.
function jitter(base: number): number {
  return base + Math.round(Math.random() * 60 - 30);
}

export function createTextObject(): TextObject {
  return {
    id: crypto.randomUUID(),
    type: 'text',
    text: 'New text',
    fontFamily: 'Arial',
    fontSizePx: 40,
    fontWeight: 700,
    color: '#111827',
    align: 'left',
    x: jitter(460),
    y: jitter(260),
    width: 320,
    height: 60,
    rotationDeg: 0,
    zIndex: 0,
    opacity: 1,
    entrance: createDefaultAnimationConfig(),
    exit: createDefaultAnimationConfig(),
  };
}

export function createRectangleObject(): ShapeObject {
  return {
    id: crypto.randomUUID(),
    type: 'shape',
    shape: 'rectangle',
    fill: '#38bdf8',
    cornerRadius: 8,
    x: jitter(500),
    y: jitter(280),
    width: 200,
    height: 140,
    rotationDeg: 0,
    zIndex: 0,
    opacity: 1,
    entrance: createDefaultAnimationConfig(),
    exit: createDefaultAnimationConfig(),
  };
}

export function createEllipseObject(): ShapeObject {
  return {
    id: crypto.randomUUID(),
    type: 'shape',
    shape: 'ellipse',
    fill: '#f472b6',
    x: jitter(500),
    y: jitter(280),
    width: 180,
    height: 180,
    rotationDeg: 0,
    zIndex: 0,
    opacity: 1,
    entrance: createDefaultAnimationConfig(),
    exit: createDefaultAnimationConfig(),
  };
}

export function createLineObject(): ShapeObject {
  return {
    id: crypto.randomUUID(),
    type: 'shape',
    shape: 'line',
    fill: '#0f172a',
    stroke: '#0f172a',
    strokeWidth: 4,
    x: jitter(460),
    y: jitter(300),
    width: 260,
    height: 20,
    rotationDeg: 0,
    zIndex: 0,
    opacity: 1,
    entrance: createDefaultAnimationConfig(),
    exit: createDefaultAnimationConfig(),
  };
}

export function createIconObject(): IconObject {
  return {
    id: crypto.randomUUID(),
    type: 'icon',
    libraryIconId: 'star',
    fill: '#facc15',
    x: jitter(500),
    y: jitter(260),
    width: 120,
    height: 120,
    rotationDeg: 0,
    zIndex: 0,
    opacity: 1,
    entrance: createDefaultAnimationConfig(),
    exit: createDefaultAnimationConfig(),
  };
}
