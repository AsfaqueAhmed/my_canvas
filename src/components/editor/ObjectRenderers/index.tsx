import type { SceneObject } from '@/lib/types/project';
import { TextObjectRenderer } from './TextObjectRenderer';
import { ShapeObjectRenderer } from './ShapeObjectRenderer';
import { IconObjectRenderer } from './IconObjectRenderer';
import { ImageObjectRenderer } from './ImageObjectRenderer';

/** Pure shape content only — no position/rotation/opacity/interactivity. Meant to be wrapped by SceneObjectNode's Group. */
export function renderObjectContent(object: SceneObject) {
  switch (object.type) {
    case 'text':
      return <TextObjectRenderer object={object} />;
    case 'shape':
      return <ShapeObjectRenderer object={object} />;
    case 'icon':
      return <IconObjectRenderer object={object} />;
    case 'image':
      return <ImageObjectRenderer object={object} />;
  }
}
