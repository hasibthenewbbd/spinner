/**
 * SpinForge — URL Encoding & Save/Load
 * 
 * Compress/decompress SpinnerConfig to/from URL parameters.
 */

import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string';
import type { SpinnerConfig } from '../types/spinner';
import { DEFAULT_CONFIG } from '../types/spinner';

/**
 * Encode a SpinnerConfig into a compressed URL parameter
 */
export function configToUrlParam(config: SpinnerConfig): string {
  const json = JSON.stringify(config);
  return compressToEncodedURIComponent(json);
}

/**
 * Decode a URL parameter back to SpinnerConfig
 */
export function urlParamToConfig(param: string): SpinnerConfig | null {
  try {
    const json = decompressFromEncodedURIComponent(param);
    if (!json) return null;
    const parsed = JSON.parse(json);
    // Validate it has the expected structure
    if (parsed && parsed.design && parsed.hub && parsed.arms) {
      return parsed as SpinnerConfig;
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Generate a shareable URL for the current config
 */
export function generateShareUrl(config: SpinnerConfig): string {
  const param = configToUrlParam(config);
  const base = window.location.origin + window.location.pathname;
  return `${base}?config=${param}`;
}

/**
 * Try to load config from current URL
 */
export function loadConfigFromUrl(): SpinnerConfig | null {
  const params = new URLSearchParams(window.location.search);
  const configParam = params.get('config');
  if (configParam) {
    return urlParamToConfig(configParam);
  }
  return null;
}

/**
 * Generate a seed string from a config
 */
export function generateSeed(config: SpinnerConfig): string {
  const json = JSON.stringify(config);
  let hash = 0;
  for (let i = 0; i < json.length; i++) {
    const char = json.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  const hex = Math.abs(hash).toString(16).toUpperCase().padStart(6, '0').substring(0, 6);
  return `SPIN-${hex}`;
}

/**
 * Download config as JSON file
 */
export function downloadConfigJson(config: SpinnerConfig, filename: string = 'spinner-design'): void {
  const json = JSON.stringify(config, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filename}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Load config from a JSON file
 */
export function loadConfigFromFile(): Promise<SpinnerConfig | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) { resolve(null); return; }

      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target?.result as string);
          if (parsed && parsed.design && parsed.hub && parsed.arms) {
            resolve(parsed as SpinnerConfig);
          } else {
            resolve(null);
          }
        } catch {
          resolve(null);
        }
      };
      reader.readAsText(file);
    };
    input.click();
  });
}
