/**
 * SpinForge — Material Utilities
 * 
 * Creates PBR materials for spinner parts.
 */

import * as THREE from 'three';

/**
 * Create a standard PBR material for a spinner part
 */
export function createPartMaterial(
  color: string,
  options: {
    metalness?: number;
    roughness?: number;
    transparent?: boolean;
    opacity?: number;
    wireframe?: boolean;
    emissive?: string;
    emissiveIntensity?: number;
  } = {}
): THREE.MeshStandardMaterial {
  const {
    metalness = 0.1,
    roughness = 0.4,
    transparent = false,
    opacity = 1,
    wireframe = false,
    emissive = '#000000',
    emissiveIntensity = 0,
  } = options;

  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    metalness,
    roughness,
    transparent,
    opacity,
    wireframe,
    emissive: new THREE.Color(emissive),
    emissiveIntensity,
    side: THREE.DoubleSide,
  });
}

/**
 * Create a highlighted version of a material (for hover/selection)
 */
export function createHighlightMaterial(
  baseMaterial: THREE.MeshStandardMaterial,
  intensity: number = 0.3
): THREE.MeshStandardMaterial {
  const mat = baseMaterial.clone();
  mat.emissive = new THREE.Color('#ffffff');
  mat.emissiveIntensity = intensity;
  return mat;
}

/**
 * Create a wireframe material
 */
export function createWireframeMaterial(
  color: string = '#6366f1'
): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    color: new THREE.Color(color),
    wireframe: true,
    transparent: true,
    opacity: 0.6,
  });
}

/**
 * Create an X-Ray material
 */
export function createXRayMaterial(
  color: string = '#6366f1'
): THREE.MeshBasicMaterial {
  return new THREE.MeshBasicMaterial({
    color: new THREE.Color(color),
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}
