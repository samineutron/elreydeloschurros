import * as THREE from 'three';

export interface DragState {
  isDragging: boolean;
  dragYaw: number;
  dragPitch: number;
  velYaw: number;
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

  const onPointerDown = (e: PointerEvent) => {
    state.isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    state.velYaw = 0;
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!state.isDragging) return;
    state.velYaw = (e.clientX - lastX) * 0.012;
    state.dragYaw += state.velYaw;
    state.dragPitch = Math.max(-0.55, Math.min(0.65, state.dragPitch + (e.clientY - lastY) * 0.008));
    lastX = e.clientX;
    lastY = e.clientY;
  };
  const onPointerUp = () => {
    state.isDragging = false;
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);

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
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
  };
}
