import * as THREE from 'three';

export interface CrownSurfaceSample {
  position: THREE.Vector3;
  normal: THREE.Vector3;
}

export interface FillingCrownSurface {
  geometry: THREE.BufferGeometry;
  center: THREE.Vector3;
  axisUp: THREE.Vector3;
  sampleSurface: (phi: number, theta: number) => CrownSurfaceSample;
}

export function createFillingCrownSurface(curve: THREE.CatmullRomCurve3): FillingCrownSurface {
  const uTop = 0.985;
  const topPoint = curve.getPointAt(uTop);
  const axisUp = curve.getTangentAt(uTop).normalize();
  const ref = Math.abs(axisUp.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
  const axisX = new THREE.Vector3().crossVectors(ref, axisUp).normalize();
  const axisZ = new THREE.Vector3().crossVectors(axisUp, axisX).normalize();
  const center = topPoint.clone().addScaledVector(axisUp, 0.03);

  const evaluatePoint = (phi: number, theta: number, target: THREE.Vector3): THREE.Vector3 => {
    const clampedPhi = Math.max(0.0005, Math.min(Math.PI - 0.0005, phi));
    const sinP = Math.sin(clampedPhi);
    const cosP = Math.cos(clampedPhi);
    const domeHeight = cosP >= 0 ? Math.pow(cosP, 0.88) * 0.255 : cosP * 0.14;

    const lobe =
      1 +
      (0.085 * Math.sin(2 * theta + 0.4) +
        0.065 * Math.cos(3 * theta - 0.8) +
        0.04 * Math.sin(5 * theta + 1.1)) *
        Math.pow(sinP, 1.15);
    const fold = 1 + 0.03 * Math.sin(clampedPhi * 4.5 + Math.cos(2 * theta) * 0.6) * sinP;

    const baseR = 0.375;
    let dripDrop = 0;
    let dripBulge = 0;
    if (clampedPhi > Math.PI * 0.46) {
      const bandPhase = Math.min(1, (clampedPhi - Math.PI * 0.46) / (Math.PI * 0.54));
      const rimBand = Math.max(0, Math.sin(bandPhase * Math.PI));
      const dripPattern = Math.max(
        0,
        0.52 * Math.sin(3 * theta + 0.5) + 0.48 * Math.sin(5 * theta - 0.9) + 0.22
      );
      dripDrop = Math.pow(rimBand, 1.2) * dripPattern * 0.22;
      dripBulge = Math.pow(rimBand, 1.4) * dripPattern * 0.042;
    }

    const tuck =
      clampedPhi > Math.PI * 0.86 ? 1 - 0.55 * ((clampedPhi - Math.PI * 0.86) / (Math.PI * 0.14)) : 1;

    const r = (baseR * sinP * lobe * fold + dripBulge) * tuck;
    const y = domeHeight - dripDrop;

    return target
      .copy(center)
      .addScaledVector(axisX, r * Math.cos(theta))
      .addScaledVector(axisZ, r * Math.sin(theta))
      .addScaledVector(axisUp, y);
  };

  const phiSegments = 36;
  const thetaSegments = 48;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const tmp = new THREE.Vector3();

  for (let i = 0; i <= phiSegments; i++) {
    const v = i / phiSegments;
    const phi = v * Math.PI;
    for (let j = 0; j <= thetaSegments; j++) {
      const u = j / thetaSegments;
      const theta = u * Math.PI * 2;
      evaluatePoint(phi, theta, tmp);
      positions.push(tmp.x, tmp.y, tmp.z);
      uvs.push(u, v);
    }
  }

  const stride = thetaSegments + 1;
  for (let i = 0; i < phiSegments; i++) {
    for (let j = 0; j < thetaSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, d, b, b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  // Verify outward winding at equator; flip if normals point inward
  const sampleIdx = Math.floor(phiSegments * 0.4) * stride;
  const nAttr = geometry.getAttribute('normal');
  const pAttr = geometry.getAttribute('position');
  const testOut = new THREE.Vector3(
    pAttr.getX(sampleIdx) - center.x,
    pAttr.getY(sampleIdx) - center.y,
    pAttr.getZ(sampleIdx) - center.z
  );
  const testNorm = new THREE.Vector3(nAttr.getX(sampleIdx), nAttr.getY(sampleIdx), nAttr.getZ(sampleIdx));
  if (testNorm.dot(testOut) < 0) {
    for (let k = 0; k < indices.length; k += 3) {
      const swap = indices[k + 1];
      indices[k + 1] = indices[k + 2];
      indices[k + 2] = swap;
    }
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
  }

  const sampleSurface = (phi: number, theta: number): CrownSurfaceSample => {
    const position = evaluatePoint(phi, theta, new THREE.Vector3());
    const pPhi = evaluatePoint(Math.min(Math.PI - 0.002, phi + 0.004), theta, new THREE.Vector3());
    const pTheta = evaluatePoint(phi, theta + 0.004, new THREE.Vector3());
    const dPhi = pPhi.sub(position);
    const dTheta = pTheta.sub(position);
    const normal = new THREE.Vector3().crossVectors(dTheta, dPhi);
    const outward = position.clone().sub(center);
    if (normal.lengthSq() < 1e-10) {
      normal.copy(outward.lengthSq() > 1e-10 ? outward : axisUp);
    } else if (normal.dot(outward) < 0) {
      normal.negate();
    }
    normal.normalize();
    return { position, normal };
  };

  return { geometry, center, axisUp, sampleSurface };
}
