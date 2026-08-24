/**
 * SpinForge — Geometry Utilities
 * 
 * Shared geometry helper functions used by all generators.
 */

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Create a rounded rectangle shape (2D profile for extrusion)
 */
export function createRoundedRectShape(
  width: number,
  height: number,
  radius: number
): THREE.Shape {
  const r = Math.min(radius, width / 2, height / 2);
  const shape = new THREE.Shape();
  const w = width / 2;
  const h = height / 2;

  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);

  return shape;
}

/**
 * Create a pill/capsule shape
 */
export function createPillShape(
  width: number,
  height: number
): THREE.Shape {
  return createRoundedRectShape(width, height, Math.min(width, height) / 2);
}

/**
 * Create a hexagonal shape
 */
export function createHexShape(radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6;
    const x = radius * Math.cos(angle);
    const y = radius * Math.sin(angle);
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

/**
 * Create a star shape
 */
export function createStarShape(
  outerRadius: number,
  innerRadius: number,
  points: number
): THREE.Shape {
  const shape = new THREE.Shape();
  const step = Math.PI / points;

  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = step * i - Math.PI / 2;
    const x = r * Math.cos(angle);
    const y = r * Math.sin(angle);
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

/**
 * Create a gear tooth profile shape
 */
export function createGearShape(
  outerRadius: number,
  innerRadius: number,
  teeth: number,
  toothWidth: number = 0.5
): THREE.Shape {
  const shape = new THREE.Shape();
  const angleStep = (Math.PI * 2) / teeth;
  const halfTooth = angleStep * toothWidth / 2;

  for (let i = 0; i < teeth; i++) {
    const angle = angleStep * i;
    // Inner part (valley)
    const a1 = angle - angleStep / 2 + halfTooth;
    const a2 = angle - halfTooth;
    // Outer part (tooth)
    const a3 = angle - halfTooth * 0.7;
    const a4 = angle + halfTooth * 0.7;
    // Back to inner
    const a5 = angle + halfTooth;

    if (i === 0) {
      shape.moveTo(innerRadius * Math.cos(a1), innerRadius * Math.sin(a1));
    }
    shape.lineTo(innerRadius * Math.cos(a2), innerRadius * Math.sin(a2));
    shape.lineTo(outerRadius * Math.cos(a3), outerRadius * Math.sin(a3));
    shape.lineTo(outerRadius * Math.cos(a4), outerRadius * Math.sin(a4));
    shape.lineTo(innerRadius * Math.cos(a5), innerRadius * Math.sin(a5));

    if (i < teeth - 1) {
      const nextA1 = angleStep * (i + 1) - angleStep / 2 + halfTooth;
      shape.lineTo(innerRadius * Math.cos(nextA1), innerRadius * Math.sin(nextA1));
    }
  }
  shape.closePath();
  return shape;
}

/**
 * Extrude a 2D shape into a 3D geometry centered on Z
 */
export function extrudeShape(
  shape: THREE.Shape,
  depth: number,
  bevelEnabled: boolean = false,
  bevelSize: number = 0.5,
  bevelSegments: number = 3
): THREE.BufferGeometry {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled,
    bevelSize: bevelEnabled ? bevelSize : 0,
    bevelThickness: bevelEnabled ? bevelSize : 0,
    bevelSegments,
  });

  // Center the extrusion on the Z axis
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

/**
 * Create a torus ring geometry
 */
export function createTorusGeometry(
  ringRadius: number,
  tubeRadius: number,
  radialSegments: number = 32,
  tubularSegments: number = 16
): THREE.BufferGeometry {
  return new THREE.TorusGeometry(ringRadius, tubeRadius, tubularSegments, radialSegments);
}

/**
 * Distribute geometry copies around a center point
 */
export function distributeRadially(
  baseGeometry: THREE.BufferGeometry,
  count: number,
  offset: number = 0
): THREE.BufferGeometry {
  if (count <= 0) return baseGeometry.clone();

  const geometries: THREE.BufferGeometry[] = [];
  const angleStep = (Math.PI * 2) / count;

  for (let i = 0; i < count; i++) {
    const angle = angleStep * i + offset;
    const geo = baseGeometry.clone();
    geo.rotateZ(angle);
    geometries.push(geo);
  }

  const merged = mergeGeometries(geometries);
  if (!merged) return baseGeometry.clone();

  // Dispose clones
  geometries.forEach(g => g.dispose());
  return merged;
}

/**
 * Create a cylinder with optional hole (bearing cavity)
 */
export function createHollowCylinder(
  outerRadius: number,
  innerRadius: number,
  height: number,
  segments: number = 64
): THREE.BufferGeometry {
  // Create outer and inner cylinders using lathe geometry
  const outerPoints: THREE.Vector2[] = [];
  const innerPoints: THREE.Vector2[] = [];
  const halfH = height / 2;

  // Create the profile for a hollow cylinder
  const shape = new THREE.Shape();

  // Outer profile clockwise
  shape.moveTo(innerRadius, halfH);
  shape.lineTo(outerRadius, halfH);
  shape.lineTo(outerRadius, -halfH);
  shape.lineTo(innerRadius, -halfH);
  shape.lineTo(innerRadius, halfH);

  // Use LatheGeometry for perfect circular result
  const points = [
    new THREE.Vector2(innerRadius, -halfH),
    new THREE.Vector2(outerRadius, -halfH),
    new THREE.Vector2(outerRadius, halfH),
    new THREE.Vector2(innerRadius, halfH),
  ];

  const geometry = new THREE.LatheGeometry(points, segments);

  // Add top and bottom caps
  const topCapGeo = createAnnulusGeometry(innerRadius, outerRadius, segments);
  topCapGeo.rotateX(-Math.PI / 2);
  topCapGeo.translate(0, halfH, 0);

  const bottomCapGeo = createAnnulusGeometry(innerRadius, outerRadius, segments);
  bottomCapGeo.rotateX(Math.PI / 2);
  bottomCapGeo.translate(0, -halfH, 0);

  const merged = mergeGeometries([geometry, topCapGeo, bottomCapGeo]);

  geometry.dispose();
  topCapGeo.dispose();
  bottomCapGeo.dispose();

  // Rotate so Z is up (spinner lies flat on XZ plane, Z is thickness)
  if (merged) {
    merged.rotateX(Math.PI / 2);
    return merged;
  }

  // Fallback
  const fallback = new THREE.CylinderGeometry(outerRadius, outerRadius, height, segments);
  fallback.rotateX(Math.PI / 2);
  return fallback;
}

/**
 * Create an annulus (ring) geometry for caps
 */
function createAnnulusGeometry(
  innerRadius: number,
  outerRadius: number,
  segments: number
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerRadius, 0, Math.PI * 2, false);

  const hole = new THREE.Path();
  hole.absarc(0, 0, innerRadius, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geometry = new THREE.ShapeGeometry(shape, segments);
  return geometry;
}

/**
 * Position geometry at a radial offset from center
 */
export function positionAtRadius(
  geometry: THREE.BufferGeometry,
  radius: number,
  angle: number
): THREE.BufferGeometry {
  const geo = geometry.clone();
  const x = radius * Math.cos(angle);
  const y = radius * Math.sin(angle);
  geo.translate(x, y, 0);
  return geo;
}

/**
 * Create a smooth tube along a path
 */
export function createTubeAlongPath(
  points: THREE.Vector3[],
  radius: number,
  tubularSegments: number = 16,
  radialSegments: number = 8
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
}

/**
 * Compute approximate volume of a geometry (for weight estimation)
 */
export function computeVolume(geometry: THREE.BufferGeometry): number {
  const position = geometry.getAttribute('position');
  const index = geometry.getIndex();

  let volume = 0;
  const p1 = new THREE.Vector3();
  const p2 = new THREE.Vector3();
  const p3 = new THREE.Vector3();

  const triCount = index ? index.count / 3 : position.count / 3;

  for (let i = 0; i < triCount; i++) {
    if (index) {
      p1.fromBufferAttribute(position, index.getX(i * 3));
      p2.fromBufferAttribute(position, index.getX(i * 3 + 1));
      p3.fromBufferAttribute(position, index.getX(i * 3 + 2));
    } else {
      p1.fromBufferAttribute(position, i * 3);
      p2.fromBufferAttribute(position, i * 3 + 1);
      p3.fromBufferAttribute(position, i * 3 + 2);
    }

    // Signed volume of tetrahedron formed with origin
    volume += p1.dot(p2.cross(p3)) / 6;
  }

  return Math.abs(volume);
}

/**
 * Safe merge that handles empty arrays
 */
export function safeMerge(geometries: THREE.BufferGeometry[]): THREE.BufferGeometry | null {
  const valid = geometries.filter(g => g && g.getAttribute('position')?.count > 0);
  if (valid.length === 0) return null;
  if (valid.length === 1) return valid[0].clone();
  return mergeGeometries(valid);
}

/**
 * Create a knurled ring by deforming vertex positions
 */
export function createKnurledTorus(
  ringRadius: number,
  tubeRadius: number,
  knurlCount: number = 24,
  knurlDepth: number = 0.3,
  segments: number = 64,
  tubeSegments: number = 16
): THREE.BufferGeometry {
  const geometry = new THREE.TorusGeometry(ringRadius, tubeRadius, tubeSegments, segments);
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');

  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const angle = Math.atan2(y, x);
    const knurlFactor = Math.sin(angle * knurlCount) * knurlDepth;

    const nx = normal.getX(i);
    const ny = normal.getY(i);
    const nz = normal.getZ(i);

    position.setXYZ(
      i,
      x + nx * knurlFactor,
      y + ny * knurlFactor,
      position.getZ(i) + nz * knurlFactor
    );
  }

  position.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}
