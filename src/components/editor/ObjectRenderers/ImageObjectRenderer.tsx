'use client';

import { useEffect, useState } from 'react';
import { Image as KonvaImage } from 'react-konva';
import type { ImageObject } from '@/lib/types/project';

function useHtmlImage(src: string): HTMLImageElement | undefined {
  const [image, setImage] = useState<HTMLImageElement>();

  useEffect(() => {
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.src = src;
    img.onload = () => setImage(img);
    return () => {
      img.onload = null;
    };
  }, [src]);

  return image;
}

/** Renders in the parent Group's local coordinate space (0,0)-(width,height); the Group owns x/y/rotation/opacity. */
export function ImageObjectRenderer({ object }: { object: ImageObject }) {
  const image = useHtmlImage(object.src);
  if (!image) return null;

  return <KonvaImage image={image} width={object.width} height={object.height} />;
}
