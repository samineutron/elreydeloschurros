import * as THREE from 'three';

export interface ChurroGeometryBundle {
  body: THREE.BufferGeometry;
  sauce: THREE.BufferGeometry;
  sugar: THREE.BufferGeometry;
  dispose: () => void;
}

interface SweptProfileOptions {
  uStart: number;
  uEnd: number;
  tubularSegments: number;
  radialSegments: number;
  baseRadius: number;
  ridgeAmplitude: number;
  twistTurns: number;
  dripSkirt: boolean;
}

export function createChurroCurve(): THREE.CatmullRomCurve3 {
  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.3, -1.32, 0.12),
    new THREE.Vector3(-0.12, -0.44, -0.08),
    new THREE.Vector3(0.12, 0.44, 0.08),
    new THREE.Vector3(0.28, 1.32, -0.1),
  ]);
}

function buildSweptStarGeometry(
  curve: THREE.CatmullRomCurve3,
  opts: SweptProfileOptions
): THREE.BufferGeometry {
  const { tubularSegments, radialSegments, baseRadius, ridgeAmplitude, twistTurns } = opts;
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= tubularSegments; i++) {
    const tNorm = i / tubularSegments;
    const baseU = opts.uStart + tNorm * (opts.uEnd - opts.uStart);
    const point = curve.getPointAt(Math.min(1, Math.max(0, baseU)));
    const normal = frames.normals[i];
    const binormal = frames.binormals[i];
    const twist = baseU * Math.PI * 2 * twistTurns;

    for (let j = 0; j <= radialSegments; j++) {
      const v = j / radialSegments;
      const theta = v * Math.PI * 2;
      const drip = opts.dripSkirt ? 0.045 * Math.sin(4 * theta + 0.8) + 0.025 * Math.cos(7 * theta) : 0;
      const u = Math.min(1, Math.max(0, baseU + (1 - tNorm) * drip));
      const edgeDist = Math.min(u, 1 - u);
      const capScale = edgeDist < 0.055 ? Math.sin((edgeDist / 0.055) * (Math.PI / 2)) : 1;

      const starWave = Math.cos(8 * (theta + twist));
      const ridge = starWave >= 0 ? Math.pow(starWave, 0.72) : -Math.pow(-starWave, 1.15) * 0.78;
      const radius = (baseRadius + ridgeAmplitude * ridge) * capScale;
      const cosT = -Math.cos(theta);
      const sinT = Math.sin(theta);

      positions.push(
        point.x + radius * (cosT * normal.x + sinT * binormal.x),
        point.y + radius * (cosT * normal.y + sinT * binormal.y),
        point.z + radius * (cosT * normal.z + sinT * binormal.z)
      );
      uvs.push(v * 2, tNorm * 4);
    }
  }

  const stride = radialSegments + 1;
  for (let i = 0; i < tubularSegments; i++) {
    for (let j = 0; j < radialSegments; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function buildSugarCrystalsGeometry(curve: THREE.CatmullRomCurve3): THREE.BufferGeometry {
  const count = 240;
  const frames = curve.computeFrenetFrames(count, false);
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const u = 0.06 + ((i * 0.6180339) % 1) * 0.88;
    const frameIdx = Math.min(count, Math.round(u * count));
    const point = curve.getPointAt(u);
    const normal = frames.normals[frameIdx];
    const binormal = frames.binormals[frameIdx];
    const twist = u * Math.PI * 2 * 0.32;
    const theta = ((i % 8) * Math.PI) / 4 - twist + Math.sin(i * 1.7) * 0.14;
    const radius = 0.398 + (i % 5) * 0.004;
    const cosT = -Math.cos(theta);
    const sinT = Math.sin(theta);

    positions[i * 3] = point.x + radius * (cosT * normal.x + sinT * binormal.x);
    positions[i * 3 + 1] = point.y + radius * (cosT * normal.y + sinT * binormal.y);
    positions[i * 3 + 2] = point.z + radius * (cosT * normal.z + sinT * binormal.z);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  return geometry;
}

export function createChurroGeometries(): ChurroGeometryBundle {
  const curve = createChurroCurve();
  const body = buildSweptStarGeometry(curve, {
    uStart: 0, uEnd: 1, tubularSegments: 96, radialSegments: 64,
    baseRadius: 0.325, ridgeAmplitude: 0.072, twistTurns: 0.32, dripSkirt: false,
  });
  const sauce = buildSweptStarGeometry(curve, {
    uStart: 0.54, uEnd: 1, tubularSegments: 48, radialSegments: 64,
    baseRadius: 0.345, ridgeAmplitude: 0.064, twistTurns: 0.32, dripSkirt: true,
  });
  const sugar = buildSugarCrystalsGeometry(curve);

  return {
    body, sauce, sugar,
    dispose: () => {
      body.dispose();
      sauce.dispose();
      sugar.dispose();
    },
  };
}
