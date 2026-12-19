import * as THREE from 'three';

function nextSeed(seed: number): number {
  return (seed * 1664525 + 1013904223) >>> 0;
}

export function createDoughTextures(): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  colorCanvas.width = bumpCanvas.width = size;
  colorCanvas.height = bumpCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;
  const bCtx = bumpCanvas.getContext('2d')!;

  const grad = cCtx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, 'hsl(34, 88%, 45%)');
  grad.addColorStop(0.5, 'hsl(28, 84%, 36%)');
  grad.addColorStop(1, 'hsl(33, 86%, 43%)');
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = 'hsl(0, 0%, 48%)';
  bCtx.fillRect(0, 0, size, size);

  let seed = 42019;
  for (let i = 0; i < 950; i++) {
    seed = nextSeed(seed);
    const x = (seed % 1000) * 0.001 * size;
    seed = nextSeed(seed);
    const y = (seed % 1000) * 0.001 * size;
    seed = nextSeed(seed);
    const radius = 2 + (seed % 100) * 0.06;

    cCtx.fillStyle = i % 3 === 0 ? 'hsla(21, 82%, 23%, 0.25)' : 'hsla(39, 94%, 56%, 0.19)';
    cCtx.beginPath();
    cCtx.arc(x, y, radius, 0, Math.PI * 2);
    cCtx.fill();

    bCtx.fillStyle = i % 2 === 0 ? 'hsla(0, 0%, 66%, 0.34)' : 'hsla(0, 0%, 30%, 0.34)';
    bCtx.beginPath();
    bCtx.arc(x, y, radius, 0, Math.PI * 2);
    bCtx.fill();
  }

  for (let i = 0; i < 620; i++) {
    seed = nextSeed(seed);
    const x = (seed % 1000) * 0.001 * size;
    seed = nextSeed(seed);
    const y = (seed % 1000) * 0.001 * size;
    cCtx.fillStyle = 'hsla(45, 100%, 96%, 0.88)';
    cCtx.fillRect(x, y, 2.2, 2.2);
    bCtx.fillStyle = 'hsla(0, 0%, 96%, 0.9)';
    bCtx.fillRect(x, y, 2.4, 2.4);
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

export function createFillingBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = 'hsl(0, 0%, 50%)';
  ctx.fillRect(0, 0, size, size);

  let seed = 71829;
  for (let i = 0; i < 240; i++) {
    seed = nextSeed(seed);
    const x = (seed % 1000) * 0.001 * size;
    seed = nextSeed(seed);
    const y = (seed % 1000) * 0.001 * size;
    seed = nextSeed(seed);
    const rx = Math.max(1, 10 + (seed % 100) * 0.24);
    const ry = Math.max(1, rx * (0.4 + ((seed >>> 4) % 50) * 0.01));
    const angle = ((seed >>> 8) % 314) * 0.01;
    const tone = i % 2 === 0 ? 'hsla(0, 0%, 64%, 0.14)' : 'hsla(0, 0%, 36%, 0.14)';

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}
