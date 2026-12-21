import { getLevelStatusWithData, type DagDataSource } from './dag-core';
import { daysBetween, isDueForReview, toLocalDateKey } from './sm2';
import type { GotchaItem, LoadedLevel, LoadedProblem } from '../types/content';
import type { PathMode, ProblemProgress } from '../types/progress';

export interface DailyQuest {
  dateKey: string;
  conceptLevel: LoadedLevel | null;
  dailyGotcha: GotchaItem;
  dueReviews: LoadedProblem[];
  newProblems: LoadedProblem[];
  allPublishedDone: boolean;
}

export function buildDailyQuestFromData(
  progressMap: Record<string, ProblemProgress>,
  pathMode: PathMode,
  mentorOverride: boolean,
  todayKey: string,
  publishedLevels: LoadedLevel[],
  gotchas: GotchaItem[],
  dagData: DagDataSource,
  dailyGoal: number = 2
): DailyQuest {
  const unlockedLevels = publishedLevels.filter((lvl) => {
    const info = getLevelStatusWithData(lvl.slug, progressMap, mentorOverride, dagData);
    return info.status === 'unlocked' || info.status === 'mastered';
  });

  // Concept focus = first unlocked unmastered level (frontier), else first published level
  const frontierLevel =
    unlockedLevels.find(
      (lvl) => getLevelStatusWithData(lvl.slug, progressMap, mentorOverride, dagData).status !== 'mastered'
    ) ??
    publishedLevels[0] ??
    null;

  // Deterministic rotation by LOCAL date (not UTC Date.now()) so it flips cleanly at local midnight
  const dayOffset = Math.abs(daysBetween('2026-01-01', todayKey));
  const dailyGotcha = gotchas[dayOffset % gotchas.length]!;

  // Due SM-2 reviews (most overdue first, prioritizing revisit/editorial)
  const dueReviews: LoadedProblem[] = [];
  for (const lvl of publishedLevels) {
    for (const prob of lvl.problems) {
      const prog = progressMap[prob.id];
      if (prog && isDueForReview(prog, todayKey)) {
        dueReviews.push(prob);
      }
    }
  }
  dueReviews.sort((a, b) => {
    const pa = progressMap[a.id]!;
    const pb = progressMap[b.id]!;
    if (pa.dueAt !== pb.dueAt) return pa.dueAt.localeCompare(pb.dueAt);
    const weight = (r: string) =>
      r === 'revisit_later' ? 0 : r === 'read_editorial' ? 1 : r === 'solved_hint' ? 2 : 3;
    return weight(pa.rating) - weight(pb.rating);
  });

  // Pick up to `dailyGoal` (1–3) new problems from unlocked levels filtered by pathMode
  const goalCount = Math.max(1, Math.min(3, dailyGoal));
  const newProblems: LoadedProblem[] = [];
  for (const lvl of unlockedLevels) {
    const eligible = lvl.problems.filter((p) => (pathMode === 'core' ? p.path === 'core' : true));
    const unseenRegular = eligible.filter((p) => !p.isBoss && !progressMap[p.id]);
    const boss = eligible.find((p) => p.isBoss && !progressMap[p.id]);

    for (const p of unseenRegular) {
      if (newProblems.length >= goalCount) break;
      newProblems.push(p);
    }
    if (newProblems.length < goalCount && unseenRegular.length === 0 && boss) {
      newProblems.push(boss);
    }
    if (newProblems.length >= goalCount) break;
  }

  const allPublishedDone =
    unlockedLevels.length === publishedLevels.length &&
    newProblems.length === 0 &&
    publishedLevels.every((lvl) =>
      lvl.problems
        .filter((p) => (pathMode === 'core' ? p.path === 'core' : true))
        .every((p) => Boolean(progressMap[p.id]))
    );

  return {
    dateKey: todayKey || toLocalDateKey(),
    conceptLevel: frontierLevel,
    dailyGotcha,
    dueReviews,
    newProblems,
    allPublishedDone,
  };
}
