import * as THREE from 'three';
import type { ChurroChispitas, ChurroTopping } from '../../../contracts/churro-3d.contract';
import { createDoughTextures, createFillingBumpTexture } from './churroTextures';

export interface ChurroMaterialBundle {
  dough: THREE.MeshStandardMaterial;
  filling: THREE.MeshStandardMaterial;
  sugar: THREE.PointsMaterial;
  sprinkle: THREE.MeshStandardMaterial;
  applyTopping: (topping: ChurroTopping) => void;
  applyChispitas: (
    mesh: THREE.InstancedMesh,
    chispitas: ChurroChispitas,
    topping: ChurroTopping
  ) => void;
  dispose: () => void;
}

const COLOR_SPRINKLES = [0xef4444, 0xfacc15, 0x38bdf8, 0x22c55e, 0xf472b6, 0xf97316, 0xa855f7];
const CHOCO_SPRINKLES = [0x2a1208, 0x7c4a28, 0x3b1b0c, 0x945c36, 0x4d2511];

export function createChurroMaterials(initialTopping: ChurroTopping): ChurroMaterialBundle {
  const { colorMap, bumpMap } = createDoughTextures();
  const fillingBump = createFillingBumpTexture();

  const dough = new THREE.MeshStandardMaterial({
    map: colorMap,
    bumpMap,
    bumpScale: 0.038,
    roughnessMap: bumpMap,
    roughness: 0.44,
    metalness: 0.04,
  });
  const filling = new THREE.MeshStandardMaterial({
    color: 0xb96424,
    bumpMap: fillingBump,
    bumpScale: 0.014,
    roughness: 0.31,
    metalness: 0.04,
  });
  const sugar = new THREE.PointsMaterial({
    color: 0xfffaf0,
    size: 0.036,
    transparent: true,
    opacity: 0.96,
    sizeAttenuation: true,
  });
  const sprinkle = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.28,
    metalness: 0.08,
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
    sugar.opacity = 0.3;
    sugar.size = 0.022;
    if (topping === 'manjar') {
      filling.color.setHex(0xb96424);
      filling.emissive.setHex(0x381705);
      filling.emissiveIntensity = 0.18;
    } else {
      filling.color.setHex(0x5c301c);
      filling.emissive.setHex(0x241007);
      filling.emissiveIntensity = 0.16;
    }
  };

  const applyChispitas = (
    mesh: THREE.InstancedMesh,
    chispitas: ChurroChispitas,
    topping: ChurroTopping
  ) => {
    if (topping === 'azucar-flor' || chispitas === 'sin-chispitas') {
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
    dough,
    filling,
    sugar,
    sprinkle,
    applyTopping,
    applyChispitas,
    dispose: () => {
      colorMap.dispose();
      bumpMap.dispose();
      fillingBump.dispose();
      dough.dispose();
      filling.dispose();
      sugar.dispose();
      sprinkle.dispose();
    },
  };
}
