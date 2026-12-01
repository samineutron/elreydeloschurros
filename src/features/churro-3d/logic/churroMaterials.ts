import * as THREE from 'three';
import type { ChurroChispitas, ChurroTopping } from '../../../contracts/churro-3d.contract';

export interface ChurroMaterialBundle {
  dough: THREE.MeshStandardMaterial;
  filling: THREE.MeshStandardMaterial;
  sugar: THREE.PointsMaterial;
  sprinkle: THREE.MeshStandardMaterial;
  applyTopping: (topping: ChurroTopping) => void;
  applyChispitas: (mesh: THREE.InstancedMesh, chispitas: ChurroChispitas, topping: ChurroTopping) => void;
  dispose: () => void;
}

const COLOR_SPRINKLES = [0xef4444, 0xfacc15, 0x38bdf8, 0x22c55e, 0xf472b6, 0xf97316];
const CHOCO_SPRINKLES = [0x3b1e0e, 0x522b16, 0x2b1409, 0x452211];

function nextSeed(seed: number): number {
  return (seed * 1664525 + 1013904223) >>> 0;
}

function createDoughTextures(): { colorMap: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  colorCanvas.width = bumpCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;
  const bCtx = bumpCanvas.getContext('2d')!;

  const grad = cCtx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, 'hsl(35, 90%, 47%)');
  grad.addColorStop(0.5, 'hsl(29, 86%, 39%)');
  grad.addColorStop(1, 'hsl(34, 88%, 45%)');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = 'hsl(0, 0%, 46%)';
  bCtx.fillRect(0, 0, size, size);

  let seed = 42019;
  for (let i = 0; i < 650; i++) {
    seed = nextSeed(seed);
    const x = (seed % 1000) * 0.001 * size;
    seed = nextSeed(seed);
    const y = (seed % 1000) * 0.001 * size;
    seed = nextSeed(seed);
    const radius = 1.5 + (seed % 100) * 0.04;

    cCtx.fillStyle = i % 3 === 0 ? 'hsla(22, 82%, 25%, 0.24)' : 'hsla(40, 94%, 58%, 0.2)';
    cCtx.beginPath();
    cCtx.arc(x, y, radius, 0, Math.PI * 2);
    cCtx.fill();

    bCtx.fillStyle = i % 2 === 0 ? 'hsla(0, 0%, 62%, 0.35)' : 'hsla(0, 0%, 34%, 0.35)';
    bCtx.beginPath();
    bCtx.arc(x, y, radius, 0, Math.PI * 2);
    bCtx.fill();
  }

  for (let i = 0; i < 420; i++) {
    seed = nextSeed(seed);
    const x = (seed % 1000) * 0.001 * size;
    seed = nextSeed(seed);
    const y = (seed % 1000) * 0.001 * size;
    cCtx.fillStyle = 'hsla(45, 100%, 96%, 0.88)';
    cCtx.fillRect(x, y, 1.8, 1.8);
    bCtx.fillStyle = 'hsla(0, 0%, 96%, 0.92)';
    bCtx.fillRect(x, y, 2, 2);
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  colorMap.wrapS = colorMap.wrapT = THREE.RepeatWrapping;
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.needsUpdate = true;
  bumpMap.needsUpdate = true;
  return { colorMap, bumpMap };
}

export function createChurroMaterials(initialTopping: ChurroTopping): ChurroMaterialBundle {
  const { colorMap, bumpMap } = createDoughTextures();
  const dough = new THREE.MeshStandardMaterial({
    map: colorMap, bumpMap, bumpScale: 0.032, roughnessMap: bumpMap, roughness: 0.45, metalness: 0.05,
  });
  const filling = new THREE.MeshStandardMaterial({
    color: 0xb05a1e, roughness: 0.36, metalness: 0.02,
  });
  const sugar = new THREE.PointsMaterial({
    color: 0xfffaf0, size: 0.036, transparent: true, opacity: 0.96, sizeAttenuation: true,
  });
  const sprinkle = new THREE.MeshStandardMaterial({
    color: 0xffffff, roughness: 0.42, metalness: 0.05,
  });

  const applyTopping = (topping: ChurroTopping) => {
    if (topping === 'azucar-flor') {
      filling.visible = false;
      dough.color.setHex(0xffe9bf);
      sugar.opacity = 0.98;
      sugar.size = 0.038;
      return;
    }
    filling.visible = true;
    dough.color.setHex(0xfff1d4);
    sugar.opacity = 0.32;
    sugar.size = 0.022;
    if (topping === 'manjar') {
      filling.color.setHex(0xb05a1e);
      filling.emissive.setHex(0x2a1003);
      filling.emissiveIntensity = 0.14;
    } else {
      filling.color.setHex(0x452211);
      filling.emissive.setHex(0x180903);
      filling.emissiveIntensity = 0.12;
    }
  };

  const applyChispitas = (mesh: THREE.InstancedMesh, chispitas: ChurroChispitas, topping: ChurroTopping) => {
    if (topping === 'azucar-flor' || chispitas === 'ninguna') {
      mesh.visible = false;
      return;
    }
    const palette = chispitas === 'colores' ? COLOR_SPRINKLES : CHOCO_SPRINKLES;
    const temp = new THREE.Color();
    for (let i = 0; i < mesh.count; i++) {
      temp.setHex(palette[i % palette.length]);
      mesh.setColorAt(i, temp);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.visible = true;
  };

  applyTopping(initialTopping);

  return {
    dough, filling, sugar, sprinkle, applyTopping, applyChispitas,
    dispose: () => {
      colorMap.dispose();
      bumpMap.dispose();
      dough.dispose();
      filling.dispose();
      sugar.dispose();
      sprinkle.dispose();
    },
  };
}
