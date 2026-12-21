import { RATING_META } from './sm2';
import type { LoadedLevel, StageLevelStub } from '../types/content';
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

export interface DagDataSource {
  levelBySlug: Map<string, LoadedLevel>;
  stubBySlug: Map<string, StageLevelStub & { stageId: string; stageTitle: string; isBonusVault: boolean }>;
}

export function isBossClearedForLevelWithData(
  slug: string,
  progressMap: Record<string, ProblemProgress>,
  data: DagDataSource
): boolean {
  const level = data.levelBySlug.get(slug);
  if (!level) return false;
  const bossProg = progressMap[level.bossProblemId];
  if (!bossProg) return false;
  return RATING_META[bossProg.rating].clearsBossGate;
}

export function getLevelStatusWithData(
  slug: string,
  progressMap: Record<string, ProblemProgress>,
  mentorOverride: boolean,
  data: DagDataSource
): LevelStatusInfo {
  const stub = data.stubBySlug.get(slug);
  const level = data.levelBySlug.get(slug);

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

  const isBossCleared = isBossClearedForLevelWithData(slug, progressMap, data);
  const blockingPublishedPrereqs: string[] = [];
  const skippedPlannedPrereqs: string[] = [];

  for (const pre of level.prerequisites) {
    const preStub = data.stubBySlug.get(pre);
    if (!preStub || preStub.status !== 'published') {
      skippedPlannedPrereqs.push(pre);
      continue;
    }
    if (!isBossClearedForLevelWithData(pre, progressMap, data)) {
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

export function getLevelProgressRatio(
  info: LevelStatusInfo,
  pathMode: PathMode
): { solved: number; total: number } {
  if (pathMode === 'core') {
    return { solved: info.coreSolved, total: info.coreTotal };
  }
  return { solved: info.fullSolved, total: info.fullTotal };
}

export function findFrontierSlugWithData(
  publishedSlugs: string[],
  progressMap: Record<string, ProblemProgress>,
  mentorOverride: boolean,
  data: DagDataSource
): string {
  for (const slug of publishedSlugs) {
    const info = getLevelStatusWithData(slug, progressMap, mentorOverride, data);
    if (info.status === 'unlocked') return slug;
  }
  return publishedSlugs[0] ?? 'hello-world-logic';
}
