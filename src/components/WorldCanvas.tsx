'use client';

import { useEffect, useRef } from 'react';
import type { SceneId } from '@/lib/formations';
import type { World } from '@/lib/world';

/** Hosts the Three.js particle world. Three loads after the text is on screen. */
interface Props {
  scene: SceneId;
  centred?: boolean;
  /** Holds the portrait in extreme close-up; letting go pulls the camera back. */
  closeUp?: boolean;
  portrait?: string | null;
}

export function WorldCanvas({ scene, centred = false, closeUp = false, portrait = null }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<World | null>(null);
  const sceneRef = useRef(scene);

  useEffect(() => {
    worldRef.current?.closeUp(closeUp);
  }, [closeUp]);

  useEffect(() => {
    sceneRef.current = scene;
    worldRef.current?.go(scene);
  }, [scene]);

  useEffect(() => {
    let cancelled = false;
    import('@/lib/world')
      .then(({ createWorld }) => {
        if (cancelled || !canvasRef.current) return;
        worldRef.current = createWorld(canvasRef.current, sceneRef.current, centred, portrait);
      })
      .catch(() => {
        // No WebGL: the page is complete without the particles, and shows the plain portrait.
        document.documentElement.dataset.flat = '';
      });
    return () => {
      cancelled = true;
      worldRef.current?.dispose();
      worldRef.current = null;
    };
  }, [centred, portrait]);

  return <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />;
}
