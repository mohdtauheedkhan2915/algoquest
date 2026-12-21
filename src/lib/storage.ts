import { manifest, publishedLevels } from './content';
import { toLocalDateKey } from './sm2';
import {
  createDefaultStateWithConfig,
  STORAGE_KEY,
  validateAndMigrateStateWithConfig,
  type StorageConfig,
} from './storage-core';
import type { ProgressStateV1 } from '../types/progress';

const storageConfig: StorageConfig = {
  defaultLevelSlug: publishedLevels[0]?.slug ?? 'hello-world-logic',
  validLevelSlugs: publishedLevels.map((l) => l.slug),
  defaultLanguage: manifest.defaultLanguage,
  activeLanguages: manifest.languages.filter((l) => l.status === 'active').map((l) => l.id),
};

export function createDefaultState(): ProgressStateV1 {
  return createDefaultStateWithConfig(storageConfig);
}

export function validateAndMigrateState(
  raw: unknown
): { ok: true; state: ProgressStateV1 } | { ok: false; error: string } {
  return validateAndMigrateStateWithConfig(raw, storageConfig);
}

export function loadState(): ProgressStateV1 {
  try {
    const rawStr = window.localStorage.getItem(STORAGE_KEY);
    if (!rawStr) return createDefaultState();
    const parsed: unknown = JSON.parse(rawStr);
    const res = validateAndMigrateState(parsed);
    return res.ok ? res.state : createDefaultState();
  } catch {
    return createDefaultState();
  }
}

export function saveState(state: ProgressStateV1): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function exportStateAsJson(state: ProgressStateV1): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `algoquest-backup-${toLocalDateKey()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
