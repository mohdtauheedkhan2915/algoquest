import { canonicalPythonGotchas, levelBySlug, publishedLevels, stubBySlug } from './content';
import { buildDailyQuestFromData, type DailyQuest } from './quest-core';
import { toLocalDateKey } from './sm2';
import type { PathMode, ProblemProgress } from '../types/progress';

export type { DailyQuest };

export function buildDailyQuest(
  progressMap: Record<string, ProblemProgress>,
  pathMode: PathMode,
  mentorOverride: boolean,
  todayKey: string = toLocalDateKey(),
  dailyGoal: number = 2
): DailyQuest {
  return buildDailyQuestFromData(
    progressMap,
    pathMode,
    mentorOverride,
    todayKey,
    publishedLevels,
    canonicalPythonGotchas,
    { levelBySlug, stubBySlug },
    dailyGoal
  );
}
