import * as THREE from 'three';
import type { ChurroTopping } from '../../../contracts/churro-3d.contract';

export interface ChurroMaterialBundle {
  dough: THREE.MeshStandardMaterial;
  sauce: THREE.MeshPhysicalMaterial;
  sugar: THREE.PointsMaterial;
  applyTopping: (topping: ChurroTopping) => void;
  dispose: () => void;
}

function nextSeed(seed: number): number {
  return (seed * 1664525 + 1013904223) >>> 0;
}

function createDoughTextures(): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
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
    map: colorMap,
    bumpMap,
    bumpScale: 0.032,
    roughnessMap: bumpMap,
    roughness: 0.45,
    metalness: 0.05,
  });

  const sauce = new THREE.MeshPhysicalMaterial({
    color: 0x9c4f1c,
    roughness: 0.15,
    metalness: 0.02,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });

  const sugar = new THREE.PointsMaterial({
    color: 0xfff8e7,
    size: 0.032,
    transparent: true,
    opacity: 0.92,
    sizeAttenuation: true,
  });

  const applyTopping = (topping: ChurroTopping) => {
    if (topping === 'azucar-canela') {
      sauce.visible = false;
      dough.color.setHex(0xffe9bf);
      sugar.opacity = 0.96;
      sugar.size = 0.036;
      return;
    }
    sauce.visible = true;
    dough.color.setHex(0xfff3db);
    sugar.opacity = 0.62;
    sugar.size = 0.026;
    if (topping === 'manjar') {
      sauce.color.setHex(0x9c4f1c);
      sauce.emissive.setHex(0x2b1103);
      sauce.emissiveIntensity = 0.18;
    } else {
      sauce.color.setHex(0x2c1508);
      sauce.emissive.setHex(0x140702);
      sauce.emissiveIntensity = 0.14;
    }
  };

  applyTopping(initialTopping);

  return {
    dough,
    sauce,
    sugar,
    applyTopping,
    dispose: () => {
      colorMap.dispose();
      bumpMap.dispose();
      dough.dispose();
      sauce.dispose();
      sugar.dispose();
    },
  };
}
