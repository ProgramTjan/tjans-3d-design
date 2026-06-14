import * as THREE from 'three';

export const FLOOR_THICKNESS = 0.22;

export function doubleSided(
  props: THREE.MeshStandardMaterialParameters,
): THREE.MeshStandardMaterialParameters {
  return { ...props, side: THREE.DoubleSide };
}

export const floorTopColor = '#c4b5a5';
export const floorBottomColor = '#3d4450';
export const wallDefaultColor = '#e8edf4';
export const wallDefaultBottomColor = '#b8c0cc';
