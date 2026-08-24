/**
 * SpinForge — 3MF Exporter
 * 
 * Generates a valid 3MF package with multi-color support.
 * 3MF is a ZIP-based archive containing XML model data.
 * 
 * Structure:
 * ├── [Content_Types].xml
 * ├── _rels/
 * │   └── .rels
 * └── 3D/
 *     └── 3dmodel.model
 */

import * as THREE from 'three';
import { zipSync, strToU8 } from 'fflate';
import type { GeneratedSpinner, SpinnerPart } from '../types/spinner';

/**
 * Export the spinner as a 3MF file with embedded colors
 */
export function exportThreeMF(spinner: GeneratedSpinner, filename: string = 'spinner'): void {
  const modelXml = generateModelXml(spinner);
  const contentTypes = generateContentTypes();
  const rels = generateRels();

  // Create ZIP archive
  const zipData = zipSync({
    '[Content_Types].xml': strToU8(contentTypes),
    '_rels': {
      '.rels': strToU8(rels),
    },
    '3D': {
      '3dmodel.model': strToU8(modelXml),
    },
  });

  // Download
  const blob = new Blob([zipData], { type: 'application/vnd.ms-package.3dmanufacturing-3dmodel+xml' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.3mf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function generateContentTypes(): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml" />
  <Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml" />
</Types>`;
}

function generateRels(): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Target="/3D/3dmodel.model" Id="rel-1" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel" />
</Relationships>`;
}

function generateModelXml(spinner: GeneratedSpinner): string {
  // Collect unique colors as base materials
  const colors = new Map<string, number>();
  spinner.parts.forEach((part) => {
    if (part.type === 'bearing-hole') return;
    if (!colors.has(part.color)) {
      colors.set(part.color, colors.size);
    }
  });

  // Build basematerials
  let materialsXml = '  <basematerials id="1">\n';
  colors.forEach((index, hex) => {
    const rgb = hexToRgb(hex);
    materialsXml += `    <base name="Material ${index}" displaycolor="${rgb}" />\n`;
  });
  materialsXml += '  </basematerials>\n';

  // Build mesh objects - each part becomes an object
  let objectsXml = '';
  let buildXml = '';
  let objectId = 2; // Start at 2 since materials is id 1

  for (const part of spinner.parts) {
    if (part.type === 'bearing-hole') continue;
    
    const meshXml = geometryToMeshXml(part, colors);
    objectsXml += `  <object id="${objectId}" name="${escapeXml(part.name)}" type="model" pid="1" pindex="${colors.get(part.color) || 0}">\n`;
    objectsXml += `    <mesh>\n${meshXml}    </mesh>\n`;
    objectsXml += `  </object>\n`;

    buildXml += `    <item objectid="${objectId}" />\n`;
    objectId++;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:m="http://schemas.microsoft.com/3dmanufacturing/material/2015/02">
  <metadata name="Title">SpinForge Spinner</metadata>
  <metadata name="Designer">SpinForge Generator</metadata>
  <metadata name="CreationDate">${new Date().toISOString()}</metadata>
  <resources>
${materialsXml}${objectsXml}  </resources>
  <build>
${buildXml}  </build>
</model>`;
}

function geometryToMeshXml(part: SpinnerPart, _colors: Map<string, number>): string {
  const geometry = part.geometry;
  const position = geometry.getAttribute('position');
  const index = geometry.getIndex();

  if (!position) return '';

  // Vertices
  let verticesXml = '      <vertices>\n';
  for (let i = 0; i < position.count; i++) {
    const x = (position.getX(i) + part.position[0]).toFixed(6);
    const y = (position.getY(i) + part.position[1]).toFixed(6);
    const z = (position.getZ(i) + part.position[2]).toFixed(6);
    verticesXml += `        <vertex x="${x}" y="${y}" z="${z}" />\n`;
  }
  verticesXml += '      </vertices>\n';

  // Triangles
  let trianglesXml = '      <triangles>\n';
  if (index) {
    for (let i = 0; i < index.count; i += 3) {
      const v1 = index.getX(i);
      const v2 = index.getX(i + 1);
      const v3 = index.getX(i + 2);
      trianglesXml += `        <triangle v1="${v1}" v2="${v2}" v3="${v3}" />\n`;
    }
  } else {
    for (let i = 0; i < position.count; i += 3) {
      trianglesXml += `        <triangle v1="${i}" v2="${i + 1}" v3="${i + 2}" />\n`;
    }
  }
  trianglesXml += '      </triangles>\n';

  return verticesXml + trianglesXml;
}

function hexToRgb(hex: string): string {
  // Convert HSL format if needed
  if (hex.startsWith('hsl')) {
    return hslToHexColor(hex);
  }

  // Ensure valid hex
  hex = hex.replace('#', '');
  if (hex.length === 3) {
    hex = hex.split('').map(c => c + c).join('');
  }

  return `#${hex.toUpperCase()}FF`; // Add alpha
}

function hslToHexColor(hslString: string): string {
  const match = hslString.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
  if (!match) return '#808080FF';

  const h = parseInt(match[1]) / 360;
  const s = parseInt(match[2]) / 100;
  const l = parseInt(match[3]) / 100;

  let r: number, g: number, b: number;
  if (s === 0) {
    r = g = b = l;
  } else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hueToRgb(p, q, h + 1/3);
    g = hueToRgb(p, q, h);
    b = hueToRgb(p, q, h - 1/3);
  }

  const toHex = (c: number) => Math.round(c * 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}FF`.toUpperCase();
}

function hueToRgb(p: number, q: number, t: number): number {
  if (t < 0) t += 1;
  if (t > 1) t -= 1;
  if (t < 1/6) return p + (q - p) * 6 * t;
  if (t < 1/2) return q;
  if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
  return p;
}

function escapeXml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
