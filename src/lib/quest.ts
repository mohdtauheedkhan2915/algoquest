import { canonicalPythonGotchas, publishedLevels } from './content';
import { getLevelStatus } from './dag';
import { isDueForReview, toLocalDateKey } from './sm2';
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

export function buildDailyQuest(
  progressMap: Record<string, ProblemProgress>,
  pathMode: PathMode,
  mentorOverride: boolean,
  todayKey: string = toLocalDateKey()
): DailyQuest {
  const unlockedLevels = publishedLevels.filter((lvl) => {
    const info = getLevelStatus(lvl.slug, progressMap, mentorOverride);
    return info.status === 'unlocked' || info.status === 'mastered';
  });

  // Concept focus = first unlocked unmastered level (frontier), else first published level
  const frontierLevel =
    unlockedLevels.find((lvl) => getLevelStatus(lvl.slug, progressMap, mentorOverride).status !== 'mastered') ??
    publishedLevels[0] ??
    null;

  // Deterministic rotation of global Python gotcha by local date
  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  const dailyGotcha = canonicalPythonGotchas[dayIndex % canonicalPythonGotchas.length]!;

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
    const weight = (r: string) => (r === 'revisit_later' ? 0 : r === 'read_editorial' ? 1 : r === 'solved_hint' ? 2 : 3);
    return weight(pa.rating) - weight(pb.rating);
  });

  // 1–2 new problems from unlocked levels filtered by pathMode
  const newProblems: LoadedProblem[] = [];
  for (const lvl of unlockedLevels) {
    const eligible = lvl.problems.filter((p) => (pathMode === 'core' ? p.path === 'core' : true));
    const unseenRegular = eligible.filter((p) => !p.isBoss && !progressMap[p.id]);
    const boss = eligible.find((p) => p.isBoss && !progressMap[p.id]);

    for (const p of unseenRegular) {
      if (newProblems.length >= 2) break;
      newProblems.push(p);
    }
    if (newProblems.length < 2 && unseenRegular.length === 0 && boss) {
      newProblems.push(boss);
    }
    if (newProblems.length >= 2) break;
  }

  // Fallback: if all unseen in unlocked levels done, look for any unmastered on active path
  const allPublishedDone =
    unlockedLevels.length === publishedLevels.length &&
    newProblems.length === 0 &&
    publishedLevels.every((lvl) =>
      lvl.problems
        .filter((p) => (pathMode === 'core' ? p.path === 'core' : true))
        .every((p) => Boolean(progressMap[p.id]))
    );

  return {
    dateKey: todayKey,
    conceptLevel: frontierLevel,
    dailyGotcha,
    dueReviews,
    newProblems,
    allPublishedDone,
  };
}
