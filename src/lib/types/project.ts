export type AnimationPreset = 'fade' | 'slide' | 'pop' | 'zoom' | 'none';

export interface AnimationConfig {
  preset: AnimationPreset;
  durationMs: number;
  delayMs: number;
}

interface BaseObject {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotationDeg: number;
  zIndex: number;
  opacity: number;
  entrance: AnimationConfig;
  exit: AnimationConfig;
}

export interface TextObject extends BaseObject {
  type: 'text';
  text: string;
  fontFamily: string;
  fontSizePx: number;
  fontWeight: 400 | 700;
  color: string;
  align: 'left' | 'center' | 'right';
}

export interface ImageObject extends BaseObject {
  type: 'image';
  assetId: string;
  src: string;
  fit: 'cover' | 'contain';
}

export interface ShapeObject extends BaseObject {
  type: 'shape';
  shape: 'rectangle' | 'ellipse' | 'line';
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  cornerRadius?: number;
}

export interface IconObject extends BaseObject {
  type: 'icon';
  libraryIconId: string;
  fill?: string;
}

export type SceneObject = TextObject | ImageObject | ShapeObject | IconObject;

export interface Scene {
  id: string;
  order: number;
  durationMs: number;
  backgroundColor: string;
  objects: SceneObject[];
  transitionOut?: 'cut' | 'fade';
}

export interface AudioTrackConfig {
  assetId: string;
  src: string;
  volume: number;
  loop: boolean;
}

export interface Project {
  id: string;
  ownerId: string;
  title: string;
  widthPx: number;
  heightPx: number;
  fps: 30;
  scenes: Scene[];
  audioTrack?: AudioTrackConfig;
  createdAt: string;
  updatedAt: string;
}

export function createDefaultAnimationConfig(): AnimationConfig {
  return { preset: 'none', durationMs: 500, delayMs: 0 };
}

export function createEmptyScene(order: number): Scene {
  return {
    id: crypto.randomUUID(),
    order,
    durationMs: 3000,
    backgroundColor: '#ffffff',
    objects: [],
  };
}
