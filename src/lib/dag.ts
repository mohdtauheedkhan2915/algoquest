import { levelBySlug, publishedLevels, stubBySlug } from './content';
import {
  findFrontierSlugWithData,
  getLevelProgressRatio,
  getLevelStatusWithData,
  isBossClearedForLevelWithData,
  type LevelStatusInfo,
  type LevelUnlockState,
} from './dag-core';
import type { ProblemProgress } from '../types/progress';

const data = { levelBySlug, stubBySlug };

export type { LevelStatusInfo, LevelUnlockState };
export { getLevelProgressRatio };

export function isBossClearedForLevel(
  slug: string,
  progressMap: Record<string, ProblemProgress>
): boolean {
  return isBossClearedForLevelWithData(slug, progressMap, data);
}

export function getLevelStatus(
  slug: string,
  progressMap: Record<string, ProblemProgress>,
  mentorOverride: boolean
): LevelStatusInfo {
  return getLevelStatusWithData(slug, progressMap, mentorOverride, data);
}

export function findFrontierLevelSlug(
  progressMap: Record<string, ProblemProgress>,
  mentorOverride: boolean
): string {
  return findFrontierSlugWithData(
    publishedLevels.map((l) => l.slug),
    progressMap,
    mentorOverride,
    data
  );
}
