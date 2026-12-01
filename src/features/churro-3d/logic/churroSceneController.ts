import * as THREE from 'three';
import type {
  ChurroChispitas,
  ChurroSceneConfig,
  ChurroTopping,
  IChurroSceneController,
} from '../../../contracts/churro-3d.contract';
import { createChurroGeometries } from './churroGeometry';
import { createChurroMaterials } from './churroMaterials';
import { attachSceneInteractions, type DragState } from './churroSceneInput';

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
  camera.position.set(0, 0.04, 4.75);

  scene.add(new THREE.HemisphereLight(0xfff7e0, 0x3e1f0d, 1.35));
  const keyLight = new THREE.DirectionalLight(0xffdf9e, 2.25);
  keyLight.position.set(2.8, 3.6, 3.4);
  const rimLight = new THREE.DirectionalLight(0xf39815, 1.15);
  rimLight.position.set(-3.0, -1.4, -2.4);
  scene.add(keyLight, rimLight);

  const geometries = createChurroGeometries();
  const materials = createChurroMaterials(config.initialTopping);
  const sprinklesMesh = new THREE.InstancedMesh(
    geometries.sprinkle,
    materials.sprinkle,
    geometries.sprinkleMatrices.length
  );
  geometries.sprinkleMatrices.forEach((matrix, idx) => sprinklesMesh.setMatrixAt(idx, matrix));
  sprinklesMesh.instanceMatrix.needsUpdate = true;

  let currentTopping = config.initialTopping;
  let currentChispitas = config.initialChispitas;
  materials.applyChispitas(sprinklesMesh, currentChispitas, currentTopping);

  const churroGroup = new THREE.Group();
  churroGroup.rotation.set(0.18, 0, -0.26);
  churroGroup.add(
    new THREE.Mesh(geometries.body, materials.dough),
    new THREE.Mesh(geometries.filling, materials.filling),
    new THREE.Points(geometries.sugar, materials.sugar),
    sprinklesMesh
  );
  scene.add(churroGroup);

  const drag: DragState = { isDragging: false, dragYaw: 0, dragPitch: 0.18, velYaw: 0 };
  let targetRadialScale = currentTopping === 'azucar-flor' ? 1 : 1.14;
  let autoYaw = 0, scrollProgress = 0, rafId = 0;

  const detachInput = attachSceneInteractions(container, renderer.domElement, camera, renderer, drag);

  const renderLoop = () => {
    rafId = requestAnimationFrame(renderLoop);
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
  renderLoop();

  return {
    setTopping: (topping: ChurroTopping) => {
      currentTopping = topping;
      targetRadialScale = topping === 'azucar-flor' ? 1 : 1.14;
      materials.applyTopping(topping);
      materials.applyChispitas(sprinklesMesh, currentChispitas, currentTopping);
    },
    setChispitas: (chispitas: ChurroChispitas) => {
      currentChispitas = chispitas;
      materials.applyChispitas(sprinklesMesh, currentChispitas, currentTopping);
    },
    setScrollProgress: (progress: number) => { scrollProgress = Math.min(1, Math.max(0, progress)); },
    dispose: () => {
      cancelAnimationFrame(rafId);
      detachInput();
      sprinklesMesh.dispose();
      geometries.dispose();
      materials.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) container.removeChild(renderer.domElement);
    },
  };
}
