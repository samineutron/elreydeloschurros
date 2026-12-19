import * as THREE from 'three';
import type {
  ChurroChispitas,
  ChurroSceneConfig,
  ChurroTopping,
  IChurroSceneController,
} from '../../../contracts/churro-3d.contract';
import { createChurroGeometries } from './churroGeometry';
import { createChurroMaterials } from './churroMaterials';
import {
  addStudioLights,
  attachSceneInteractions,
  supportsWebGL,
  type DragState,
} from './churroSceneInput';

export function createChurroSceneController(
  container: HTMLElement,
  config: ChurroSceneConfig
): IChurroSceneController | null {
  if (!supportsWebGL()) return null;
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      alpha: true, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  const width = container.clientWidth || 320;
  const height = container.clientHeight || 360;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.domElement.className = 'absolute inset-0 block h-full w-full touch-pan-y select-none';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
  camera.position.set(0, 0.04, 4.75);
  addStudioLights(scene);

  const geometries = createChurroGeometries();
  const materials = createChurroMaterials(config.initialTopping);
  const sprinklesMesh = new THREE.InstancedMesh(geometries.sprinkle, materials.sprinkle, geometries.sprinkleMatrices.length);
  const initColor = new THREE.Color(0xffffff);
  geometries.sprinkleMatrices.forEach((matrix, idx) => {
    sprinklesMesh.setMatrixAt(idx, matrix);
    sprinklesMesh.setColorAt(idx, initColor);
  });
  sprinklesMesh.instanceMatrix.needsUpdate = true;
  if (sprinklesMesh.instanceColor) sprinklesMesh.instanceColor.needsUpdate = true;

  let currentTopping = config.initialTopping;
  let currentChispitas = config.initialChispitas;
  materials.applyChispitas(sprinklesMesh, currentChispitas, currentTopping);

  const fillingMesh = new THREE.Mesh(geometries.filling, materials.filling);
  const fillingCrownMesh = new THREE.Mesh(geometries.fillingCrown, materials.filling);
  fillingMesh.visible = fillingCrownMesh.visible = currentTopping !== 'azucar-flor';

  const churroGroup = new THREE.Group();
  churroGroup.rotation.set(0.18, 0, -0.26);
  churroGroup.add(
    new THREE.Mesh(geometries.body, materials.dough),
    fillingMesh,
    fillingCrownMesh,
    new THREE.Points(geometries.sugar, materials.sugar),
    sprinklesMesh
  );
  scene.add(churroGroup);

  const drag: DragState = { isDragging: false, dragYaw: 0, dragPitch: 0.18, velYaw: 0 };
  let targetRadialScale = currentTopping === 'azucar-flor' ? 1 : 1.14;
  let autoYaw = 0, scrollProgress = 0, rafId = 0, isInViewport = true, isDisposed = false;
  const detachInput = attachSceneInteractions(container, renderer.domElement, camera, renderer, drag);

  const renderFrame = () => {
    if (isDisposed || !isInViewport || document.hidden) {
      rafId = 0;
      return;
    }
    rafId = requestAnimationFrame(renderFrame);
    if (!drag.isDragging) {
      if (config.autoRotate) autoYaw += 0.006;
      drag.dragYaw += drag.velYaw;
      drag.velYaw *= 0.92;
    }
    const targetY = autoYaw + drag.dragYaw + scrollProgress * Math.PI * 2 * config.scrollIntensity;
    churroGroup.rotation.y += (targetY - churroGroup.rotation.y) * 0.12;
    churroGroup.rotation.x += (drag.dragPitch - churroGroup.rotation.x) * 0.12;
    const nextRadial = churroGroup.scale.x + (targetRadialScale - churroGroup.scale.x) * 0.14;
    churroGroup.scale.set(nextRadial, nextRadial > 1.05 ? 1.05 : 1, nextRadial);
    churroGroup.position.y = Math.sin(autoYaw * 1.5) * 0.05;
    renderer.render(scene, camera);
  };

  const ensureRunning = () => {
    if (!isDisposed && isInViewport && !document.hidden && rafId === 0) renderFrame();
  };

  const io = new IntersectionObserver(([entry]) => {
    isInViewport = Boolean(entry?.isIntersecting);
    if (isInViewport) { renderer.render(scene, camera); ensureRunning(); }
  }, { threshold: 0.01 });
  io.observe(container);
  const onVisibility = () => { if (!document.hidden) ensureRunning(); };
  document.addEventListener('visibilitychange', onVisibility);
  renderer.render(scene, camera);
  ensureRunning();

  return {
    setTopping: (topping: ChurroTopping) => {
      currentTopping = topping;
      targetRadialScale = topping === 'azucar-flor' ? 1 : 1.14;
      fillingMesh.visible = fillingCrownMesh.visible = topping !== 'azucar-flor';
      materials.applyTopping(topping);
      materials.applyChispitas(sprinklesMesh, currentChispitas, currentTopping);
      renderer.render(scene, camera);
      ensureRunning();
    },
    setChispitas: (chispitas: ChurroChispitas) => {
      currentChispitas = chispitas;
      materials.applyChispitas(sprinklesMesh, currentChispitas, currentTopping);
      renderer.render(scene, camera);
      ensureRunning();
    },
    setScrollProgress: (progress: number) => { scrollProgress = Math.min(1, Math.max(0, progress)); },
    dispose: () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      detachInput();
      sprinklesMesh.dispose();
      geometries.dispose();
      materials.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) container.removeChild(renderer.domElement);
    },
  };
}
