import * as THREE from 'three';
import type { FillingCrownSurface } from './churroCrownGeometry';

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

function dripScore(theta: number): number {
  return 0.52 * Math.sin(3 * theta + 0.5) + 0.48 * Math.sin(5 * theta - 0.9) + 0.22;
}

export function buildSprinkleMatrices(
  crown: FillingCrownSurface,
  count = 120
): THREE.Matrix4[] {
  const matrices: THREE.Matrix4[] = [];
  const domeCount = Math.round(count * 0.82);
  const dripCount = Math.max(0, count - domeCount);
  const phiMin = Math.PI * 0.07;
  const phiMax = Math.PI * 0.68;
  const cosMin = Math.cos(phiMin);
  const cosSpan = cosMin - Math.cos(phiMax);

  const pushSprinkle = (phi: number, theta: number, seed: number) => {
    const { position, normal } = crown.sampleSurface(phi, theta);
    const pos = position.clone().addScaledVector(normal, 0.008);

    const ref =
      Math.abs(normal.y) < 0.88 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
    const t1 = new THREE.Vector3().crossVectors(ref, normal).normalize();
    const t2 = new THREE.Vector3().crossVectors(normal, t1).normalize();

    const spin = ((seed * 2.39996) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const longAxis = t1
      .clone()
      .multiplyScalar(Math.cos(spin))
      .addScaledVector(t2, Math.sin(spin));

    const tilt = Math.sin(seed * 3.7) * 0.09;
    longAxis.addScaledVector(normal, tilt).normalize();

    const sideAxis = new THREE.Vector3().crossVectors(normal, longAxis).normalize();
    const upNormal = new THREE.Vector3().crossVectors(longAxis, sideAxis).normalize();

    const basis = new THREE.Matrix4().makeBasis(sideAxis, longAxis, upNormal);
    const scaleLen = 0.88 + ((Math.sin(seed * 1.9) * 0.5 + 0.5) * 0.26);
    const scaleRad = 0.95 + ((Math.cos(seed * 2.7) * 0.5 + 0.5) * 0.13);
    const scaleMat = new THREE.Matrix4().makeScale(scaleRad, scaleLen, scaleRad);

    basis.multiply(scaleMat);
    basis.setPosition(pos);
    matrices.push(basis);
  };

  for (let i = 0; i < domeCount; i++) {
    const t = (i + 0.5) / domeCount;
    const jitter = Math.sin(i * 12.9898) * 0.025;
    const cosPhi = Math.max(Math.cos(phiMax), Math.min(cosMin, cosMin - (t + jitter) * cosSpan));
    const phi = Math.acos(cosPhi);
    const theta = i * GOLDEN_ANGLE + Math.cos(i * 4.3) * 0.12;
    pushSprinkle(phi, theta, i + 1);
  }

  let placed = 0;
  let attempt = 0;
  while (placed < dripCount && attempt < dripCount * 12) {
    const theta = (attempt * GOLDEN_ANGLE * 1.7 + 0.35) % (Math.PI * 2);
    const score = dripScore(theta);
    attempt += 1;
    if (score < 0.18 && attempt < dripCount * 8) continue;

    const bandFrac = 0.5 + 0.5 * Math.sin(placed * 2.13 + score * 3.1);
    const phi = Math.PI * (0.66 + bandFrac * 0.15);
    pushSprinkle(phi, theta, domeCount + placed + 1);
    placed += 1;
  }

  return matrices;
}
