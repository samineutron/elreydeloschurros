import * as THREE from 'three';

export interface DragState {
  isDragging: boolean;
  dragYaw: number;
  dragPitch: number;
  velYaw: number;
}

export function supportsWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const probe = document.createElement('canvas');
    return Boolean(probe.getContext('webgl2') || probe.getContext('webgl'));
  } catch {
    return false;
  }
}

export function addStudioLights(scene: THREE.Scene): void {
  const key = new THREE.DirectionalLight(0xffdf9e, 2.35);
  key.position.set(2.8, 3.6, 3.4);
  const rim = new THREE.DirectionalLight(0xf39815, 1.35);
  rim.position.set(-3.0, -1.4, -2.4);
  const fill = new THREE.DirectionalLight(0xfbe8b6, 0.7);
  fill.position.set(-2.2, 1.8, 2.8);
  scene.add(new THREE.HemisphereLight(0xfff7e0, 0x3e1f0d, 1.45), key, rim, fill);
}

export function attachSceneInteractions(
  container: HTMLElement,
  canvas: HTMLCanvasElement,
  camera: THREE.PerspectiveCamera,
  renderer: THREE.WebGLRenderer,
  state: DragState
): () => void {
  let lastX = 0;
  let lastY = 0;
  let activePointerId: number | null = null;

  const onPointerDown = (e: PointerEvent) => {
    activePointerId = e.pointerId;
    state.isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    state.velYaw = 0;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignora entornos sin pointer capture
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!state.isDragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
    state.velYaw = (e.clientX - lastX) * 0.012;
    state.dragYaw += state.velYaw;
    state.dragPitch = Math.max(-0.55, Math.min(0.65, state.dragPitch + (e.clientY - lastY) * 0.008));
    lastX = e.clientX;
    lastY = e.clientY;
  };

  const releaseDrag = (e?: PointerEvent) => {
    if (e && activePointerId !== null && e.pointerId !== activePointerId) return;
    if (activePointerId !== null && canvas.hasPointerCapture?.(activePointerId)) {
      try {
        canvas.releasePointerCapture(activePointerId);
      } catch {
        // Ignora captura ya liberada
      }
    }
    activePointerId = null;
    state.isDragging = false;
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove, { passive: true });
  canvas.addEventListener('pointerup', releaseDrag);
  canvas.addEventListener('pointercancel', releaseDrag);
  canvas.addEventListener('lostpointercapture', releaseDrag);

  const resizeObserver = new ResizeObserver((entries) => {
    const rect = entries[0]?.contentRect;
    if (!rect || rect.width <= 0 || rect.height <= 0) return;
    camera.aspect = rect.width / rect.height;
    camera.updateProjectionMatrix();
    renderer.setSize(rect.width, rect.height);
  });
  resizeObserver.observe(container);

  return () => {
    resizeObserver.disconnect();
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', releaseDrag);
    canvas.removeEventListener('pointercancel', releaseDrag);
    canvas.removeEventListener('lostpointercapture', releaseDrag);
  };
}
