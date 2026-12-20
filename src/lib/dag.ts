import { levelBySlug, stubBySlug } from './content';
import { RATING_META } from './sm2';
import type { PathMode, ProblemProgress } from '../types/progress';

export type LevelUnlockState = 'mastered' | 'unlocked' | 'locked' | 'planned';

export interface LevelStatusInfo {
  slug: string;
  status: LevelUnlockState;
  isPublished: boolean;
  isBossCleared: boolean;
  blockingPublishedPrereqs: string[];
  skippedPlannedPrereqs: string[];
  coreSolved: number;
  coreTotal: number;
  fullSolved: number;
  fullTotal: number;
}

export function isBossClearedForLevel(
  slug: string,
  progressMap: Record<string, ProblemProgress>
): boolean {
  const level = levelBySlug.get(slug);
  if (!level) return false;
  const bossProg = progressMap[level.bossProblemId];
  if (!bossProg) return false;
  return RATING_META[bossProg.rating].clearsBossGate;
}

export function getLevelStatus(
  slug: string,
  progressMap: Record<string, ProblemProgress>,
  mentorOverride: boolean
): LevelStatusInfo {
  const stub = stubBySlug.get(slug);
  const level = levelBySlug.get(slug);

  if (!stub || !level || stub.status !== 'published') {
    return {
      slug,
      status: 'planned',
      isPublished: false,
      isBossCleared: false,
      blockingPublishedPrereqs: [],
      skippedPlannedPrereqs: [],
      coreSolved: 0,
      coreTotal: stub?.targetCore ?? 0,
      fullSolved: 0,
      fullTotal: stub?.targetTotal ?? 0,
    };
  }

  const coreProblems = level.problems.filter((p) => p.path === 'core');
  const coreSolved = coreProblems.filter((p) => {
    const pr = progressMap[p.id];
    return pr && RATING_META[pr.rating].grantsMasteryCredit;
  }).length;
  const fullSolved = level.problems.filter((p) => {
    const pr = progressMap[p.id];
    return pr && RATING_META[pr.rating].grantsMasteryCredit;
  }).length;

  const isBossCleared = isBossClearedForLevel(slug, progressMap);
  const blockingPublishedPrereqs: string[] = [];
  const skippedPlannedPrereqs: string[] = [];

  for (const pre of level.prerequisites) {
    const preStub = stubBySlug.get(pre);
    if (!preStub || preStub.status !== 'published') {
      skippedPlannedPrereqs.push(pre);
      continue;
    }
    if (!isBossClearedForLevel(pre, progressMap)) {
      blockingPublishedPrereqs.push(pre);
    }
  }

  let status: LevelUnlockState = 'unlocked';
  if (isBossCleared) {
    status = 'mastered';
  } else if (blockingPublishedPrereqs.length > 0 && !mentorOverride) {
    status = 'locked';
  }

  return {
    slug,
    status,
    isPublished: true,
    isBossCleared,
    blockingPublishedPrereqs,
    skippedPlannedPrereqs,
    coreSolved,
    coreTotal: coreProblems.length,
    fullSolved,
    fullTotal: level.problems.length,
  };
}

export function getLevelProgressRatio(info: LevelStatusInfo, pathMode: PathMode): { solved: number; total: number } {
  if (pathMode === 'core') {
    return { solved: info.coreSolved, total: info.coreTotal };
  }
  return { solved: info.fullSolved, total: info.fullTotal };
}
