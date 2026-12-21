import { canonicalPythonGotchas, levelBySlug, publishedLevels, stubBySlug } from './content';
import {
  buildDailyQuestFromData,
  type DailyQuest,
  type DailyScheduleDay,
} from './quest-core';
import { toLocalDateKey } from './sm2';
import type { ConceptProgress, PathMode, ProblemProgress } from '../types/progress';

export type { DailyQuest, DailyScheduleDay };

export function buildDailyQuest(
  progressMap: Record<string, ProblemProgress>,
  pathMode: PathMode,
  mentorOverride: boolean,
  todayKey: string = toLocalDateKey(),
  dailyGoal: number = 2,
  conceptProgressMap: Record<string, ConceptProgress> = {}
): DailyQuest {
  return buildDailyQuestFromData(
    progressMap,
    pathMode,
    mentorOverride,
    todayKey,
    publishedLevels,
    canonicalPythonGotchas,
    { levelBySlug, stubBySlug },
    dailyGoal,
    conceptProgressMap
  );
}
