import * as THREE from 'three';

export function buildSprinkleMatrices(
  curve: THREE.CatmullRomCurve3,
  count: number
): THREE.Matrix4[] {
  const frames = curve.computeFrenetFrames(count, false);
  const matrices: THREE.Matrix4[] = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < count; i++) {
    const u = 0.08 + ((i * 0.6180339) % 1) * 0.84;
    const idx = Math.min(count, Math.round(u * count));
    const point = curve.getPointAt(u);
    const normal = frames.normals[idx];
    const binormal = frames.binormals[idx];
    const twist = u * Math.PI * 2 * 0.32;
    const theta = ((i % 8) * Math.PI) / 4 - twist + Math.cos(i * 2.1) * 0.22;
    const radius = 0.392;
    const cosT = -Math.cos(theta);
    const sinT = Math.sin(theta);

    dummy.position.set(
      point.x + radius * (cosT * normal.x + sinT * binormal.x),
      point.y + radius * (cosT * normal.y + sinT * binormal.y),
      point.z + radius * (cosT * normal.z + sinT * binormal.z)
    );
    dummy.rotation.set(i * 0.9, theta, i * 0.6);
    dummy.updateMatrix();
    matrices.push(dummy.matrix.clone());
  }

  return matrices;
}
