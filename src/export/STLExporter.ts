/**
 * SpinForge — STL Exporter
 * 
 * Exports spinner geometry as STL file(s).
 */

import * as THREE from 'three';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';
import type { GeneratedSpinner } from '../types/spinner';

/**
 * Export the entire spinner as a single combined STL file
 */
export function exportCombinedSTL(spinner: GeneratedSpinner, filename: string = 'spinner'): void {
  const scene = new THREE.Scene();

  for (const part of spinner.parts) {
    if (part.type === 'bearing-hole') continue;
    
    const mesh = new THREE.Mesh(part.geometry);
    mesh.position.set(...part.position);
    scene.add(mesh);
  }

  const exporter = new STLExporter();
  const stlString = exporter.parse(scene, { binary: true });

  downloadBlob(stlString as unknown as DataView, `${filename}.stl`, 'model/stl');

  // Cleanup
  scene.clear();
}

/**
 * Export individual parts as separate STL files
 */
export function exportIndividualSTLs(spinner: GeneratedSpinner, baseName: string = 'spinner'): void {
  const exporter = new STLExporter();

  for (const part of spinner.parts) {
    if (part.type === 'bearing-hole') continue;

    const scene = new THREE.Scene();
    const mesh = new THREE.Mesh(part.geometry);
    mesh.position.set(...part.position);
    scene.add(mesh);

    const stlData = exporter.parse(scene, { binary: true });
    downloadBlob(stlData as unknown as DataView, `${baseName}-${part.id}.stl`, 'model/stl');

    scene.clear();
  }
}

function downloadBlob(data: DataView | string, filename: string, mimeType: string): void {
  let blob: Blob;
  if (data instanceof DataView) {
    blob = new Blob([data], { type: mimeType });
  } else if (typeof data === 'string') {
    blob = new Blob([data], { type: mimeType });
  } else {
    blob = new Blob([data as ArrayBuffer], { type: mimeType });
  }

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
