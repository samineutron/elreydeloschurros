import * as THREE from 'three';
import { buildSprinkleMatrices } from './churroSprinkles';

export interface ChurroGeometryBundle {
  body: THREE.BufferGeometry;
  filling: THREE.BufferGeometry;
  fillingCrown: THREE.BufferGeometry;
  sugar: THREE.BufferGeometry;
  sprinkle: THREE.BufferGeometry;
  sprinkleMatrices: THREE.Matrix4[];
  dispose: () => void;
}

interface SweptProfileOptions {
  tubularSegments: number;
  radialSegments: number;
  baseRadius: number;
  ridgeAmplitude: number;
  twistTurns: number;
  endTaper: number;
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
  const { tubularSegments, radialSegments, baseRadius, ridgeAmplitude, twistTurns, endTaper } = opts;
  const frames = curve.computeFrenetFrames(tubularSegments, false);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= tubularSegments; i++) {
    const u = i / tubularSegments;
    const point = curve.getPointAt(u);
    const normal = frames.normals[i];
    const binormal = frames.binormals[i];
    const twist = u * Math.PI * 2 * twistTurns;
    const edgeDist = Math.min(u, 1 - u);
    const capScale = edgeDist < endTaper ? Math.sin((edgeDist / endTaper) * (Math.PI / 2)) : 1;

    for (let j = 0; j <= radialSegments; j++) {
      const v = j / radialSegments;
      const theta = v * Math.PI * 2;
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
      uvs.push(v * 2, u * 4);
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

function buildSurfacePoints(curve: THREE.CatmullRomCurve3, count: number): THREE.BufferGeometry {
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
    tubularSegments: 96, radialSegments: 64, baseRadius: 0.325,
    ridgeAmplitude: 0.074, twistTurns: 0.32, endTaper: 0.065,
  });
  const filling = buildSweptStarGeometry(curve, {
    tubularSegments: 64, radialSegments: 32, baseRadius: 0.205,
    ridgeAmplitude: 0, twistTurns: 0, endTaper: 0.015,
  });
  const fillingCrown = new THREE.SphereGeometry(0.28, 28, 22);
  const topPoint = curve.getPointAt(0.985);
  fillingCrown.scale(1.06, 0.92, 1.06);
  fillingCrown.translate(topPoint.x, topPoint.y + 0.04, topPoint.z);

  const sugar = buildSurfacePoints(curve, 260);
  const sprinkle = new THREE.CapsuleGeometry(0.014, 0.038, 3, 6);
  const sprinkleMatrices = buildSprinkleMatrices(curve, 96);

  return {
    body, filling, fillingCrown, sugar, sprinkle, sprinkleMatrices,
    dispose: () => {
      body.dispose();
      filling.dispose();
      fillingCrown.dispose();
      sugar.dispose();
      sprinkle.dispose();
    },
  };
}
