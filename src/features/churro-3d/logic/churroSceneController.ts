import * as THREE from 'three';
import type { ChurroSceneConfig, ChurroTopping, IChurroSceneController } from '../../../contracts/churro-3d.contract';
import { createChurroGeometries } from './churroGeometry';
import { createChurroMaterials } from './churroMaterials';

function supportsWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const probe = document.createElement('canvas');
    return Boolean(probe.getContext('webgl2') || probe.getContext('webgl'));
  } catch {
    return false;
  }
}

export function createChurroSceneController(
  container: HTMLElement,
  config: ChurroSceneConfig
): IChurroSceneController | null {
  if (!supportsWebGL()) return null;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }

  const width = container.clientWidth || 320;
  const height = container.clientHeight || 360;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.domElement.className = 'absolute inset-0 block h-full w-full touch-pan-y select-none';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
  camera.position.set(0, 0.04, 4.55);

  scene.add(new THREE.HemisphereLight(0xfff7e0, 0x3e1f0d, 1.35));
  const keyLight = new THREE.DirectionalLight(0xffdf9e, 2.25);
  keyLight.position.set(2.8, 3.6, 3.4);
  const rimLight = new THREE.DirectionalLight(0xf39815, 1.15);
  rimLight.position.set(-3.0, -1.4, -2.4);
  scene.add(keyLight, rimLight);

  const geometries = createChurroGeometries();
  const materials = createChurroMaterials(config.initialTopping);
  const churroGroup = new THREE.Group();
  churroGroup.rotation.set(0.18, 0, -0.26);
  churroGroup.add(
    new THREE.Mesh(geometries.body, materials.dough),
    new THREE.Mesh(geometries.sauce, materials.sauce),
    new THREE.Points(geometries.sugar, materials.sugar)
  );
  scene.add(churroGroup);

  let autoYaw = 0, dragYaw = 0, dragPitch = 0.18, velYaw = 0, scrollProgress = 0;
  let isDragging = false, lastX = 0, lastY = 0, rafId = 0;

  const onPointerDown = (e: PointerEvent) => {
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    velYaw = 0;
  };
  const onPointerMove = (e: PointerEvent) => {
    if (!isDragging) return;
    velYaw = (e.clientX - lastX) * 0.012;
    dragYaw += velYaw;
    dragPitch = Math.max(-0.55, Math.min(0.65, dragPitch + (e.clientY - lastY) * 0.008));
    lastX = e.clientX;
    lastY = e.clientY;
  };
  const onPointerUp = () => { isDragging = false; };

  const canvas = renderer.domElement;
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

  const renderLoop = () => {
    rafId = requestAnimationFrame(renderLoop);
    if (!isDragging) {
      if (config.autoRotate) autoYaw += 0.006;
      dragYaw += velYaw;
      velYaw *= 0.92;
    }
    const targetY = autoYaw + dragYaw + scrollProgress * Math.PI * 2 * config.scrollIntensity;
    churroGroup.rotation.y += (targetY - churroGroup.rotation.y) * 0.12;
    churroGroup.rotation.x += (dragPitch - churroGroup.rotation.x) * 0.12;
    churroGroup.position.y = Math.sin(autoYaw * 1.5) * 0.05;
    renderer.render(scene, camera);
  };
  renderLoop();

  return {
    setTopping: (topping: ChurroTopping) => materials.applyTopping(topping),
    setScrollProgress: (progress: number) => { scrollProgress = Math.min(1, Math.max(0, progress)); },
    dispose: () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      geometries.dispose();
      materials.dispose();
      renderer.dispose();
      if (canvas.parentElement === container) container.removeChild(canvas);
    },
  };
}
