import { getLevelStatusWithData, type DagDataSource } from './dag-core';
import {
  addDays,
  daysBetween,
  isConceptDueForReview,
  isDueForReview,
  isoToLocalDateKey,
  toLocalDateKey,
} from './sm2';
import type { GotchaItem, LoadedLevel, LoadedProblem } from '../types/content';
import type { ConceptProgress, PathMode, ProblemProgress } from '../types/progress';

export interface DailyScheduleDay {
  dateKey: string;
  dueProblems: LoadedProblem[];
  dueConcepts: LoadedLevel[];
  newProblemsTarget: number;
}

export interface DailyQuest {
  dateKey: string;
  dailyGoal: number;
  conceptLevel: LoadedLevel | null;
  dailyGotcha: GotchaItem;
  dueReviews: LoadedProblem[];
  newProblems: LoadedProblem[];
  dueConcepts: LoadedLevel[];
  completedNewToday: LoadedProblem[];
  completedReviewsToday: LoadedProblem[];
  completedConceptsToday: LoadedLevel[];
  remainingProblemCount: number;
  forecast: DailyScheduleDay[];
  allPublishedDone: boolean;
}

function isNewAttemptOnDate(prog: ProblemProgress, todayKey: string): boolean {
  if (isoToLocalDateKey(prog.lastRatedAt) !== todayKey) return false;
  const lastEvent = prog.history[prog.history.length - 1];
  if (lastEvent) {
    if ('prevSnapshot' in lastEvent) return lastEvent.prevSnapshot === null;
    return prog.history.length <= 1;
  }
  return prog.repetitions <= 1 && prog.intervalDays <= 14;
}

export function buildDailyQuestFromData(
  progressMap: Record<string, ProblemProgress>,
  pathMode: PathMode,
  mentorOverride: boolean,
  todayKey: string,
  publishedLevels: LoadedLevel[],
  gotchas: GotchaItem[],
  dagData: DagDataSource,
  dailyGoal: number = 2,
  conceptProgressMap: Record<string, ConceptProgress> = {}
): DailyQuest {
  const effectiveToday = todayKey || toLocalDateKey();
  const goalCount = Math.max(1, Math.min(5, Math.round(dailyGoal)));

  const unlockedLevels = publishedLevels.filter((lvl) => {
    const info = getLevelStatusWithData(lvl.slug, progressMap, mentorOverride, dagData);
    return info.status === 'unlocked' || info.status === 'mastered';
  });

  // Concept focus = first unlocked unmastered level (frontier), else first published level
  const frontierLevel =
    unlockedLevels.find(
      (lvl) =>
        getLevelStatusWithData(lvl.slug, progressMap, mentorOverride, dagData).status !== 'mastered'
    ) ??
    publishedLevels[0] ??
    null;

  // Deterministic rotation by LOCAL date (not UTC Date.now()) so it flips cleanly at local midnight
  const dayOffset = Math.abs(daysBetween('2026-01-01', effectiveToday));
  const dailyGotcha = gotchas[dayOffset % gotchas.length]!;

  // Classify problem reviews due today and work already completed today
  const dueReviews: LoadedProblem[] = [];
  const completedNewToday: LoadedProblem[] = [];
  const completedReviewsToday: LoadedProblem[] = [];
  const allUnseenEligible: LoadedProblem[] = [];

  for (const lvl of publishedLevels) {
    for (const prob of lvl.problems) {
      const prog = progressMap[prob.id];
      const inPath = pathMode === 'core' ? prob.path === 'core' : true;
      if (!prog) {
        if (inPath) allUnseenEligible.push(prob);
        continue;
      }
      if (isDueForReview(prog, effectiveToday)) {
        dueReviews.push(prob);
      } else if (isoToLocalDateKey(prog.lastRatedAt) === effectiveToday) {
        if (isNewAttemptOnDate(prog, effectiveToday)) {
          completedNewToday.push(prob);
        } else {
          completedReviewsToday.push(prob);
        }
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

  // Remaining new problems allowed under today's dailyGoal
  const remainingNewTarget = Math.max(0, goalCount - completedNewToday.length);
  const newProblems: LoadedProblem[] = [];
  if (remainingNewTarget > 0) {
    for (const lvl of unlockedLevels) {
      const eligible = lvl.problems.filter((p) => (pathMode === 'core' ? p.path === 'core' : true));
      const unseenRegular = eligible.filter((p) => !p.isBoss && !progressMap[p.id]);
      const boss = eligible.find((p) => p.isBoss && !progressMap[p.id]);

      for (const p of unseenRegular) {
        if (newProblems.length >= remainingNewTarget) break;
        newProblems.push(p);
      }
      if (newProblems.length < remainingNewTarget && unseenRegular.length === 0 && boss) {
        newProblems.push(boss);
      }
      if (newProblems.length >= remainingNewTarget) break;
    }
  }

  // Concept spaced-repetition queue:
  // 1) All previously rated concepts that are due today (most overdue, forgot -> fuzzy -> got_it).
  // 2) At most 1 unreviewed concept from a started level (or frontier level on day 1).
  const scheduledDueConcepts: LoadedLevel[] = [];
  const completedConceptsToday: LoadedLevel[] = [];
  const unreviewedStartedLevels: LoadedLevel[] = [];

  for (const lvl of publishedLevels) {
    const cProg = conceptProgressMap[lvl.slug];
    if (cProg) {
      if (isConceptDueForReview(cProg, effectiveToday)) {
        scheduledDueConcepts.push(lvl);
      } else if (isoToLocalDateKey(cProg.lastRatedAt) === effectiveToday) {
        completedConceptsToday.push(lvl);
      }
    } else if (lvl.problems.some((p) => Boolean(progressMap[p.id]))) {
      unreviewedStartedLevels.push(lvl);
    }
  }

  scheduledDueConcepts.sort((a, b) => {
    const ca = conceptProgressMap[a.slug]!;
    const cb = conceptProgressMap[b.slug]!;
    if (ca.dueAt !== cb.dueAt) return ca.dueAt.localeCompare(cb.dueAt);
    const weight = (r: string) => (r === 'forgot' ? 0 : r === 'fuzzy' ? 1 : 2);
    return weight(ca.rating) - weight(cb.rating);
  });

  const dueConcepts: LoadedLevel[] = [...scheduledDueConcepts];
  const alreadyReviewedNewConceptToday = completedConceptsToday.some((lvl) => {
    const cProg = conceptProgressMap[lvl.slug];
    if (!cProg) return false;
    const lastEvent = cProg.history[cProg.history.length - 1];
    return lastEvent
      ? 'prevSnapshot' in lastEvent
        ? lastEvent.prevSnapshot === null
        : cProg.history.length <= 1
      : true;
  });

  if (!alreadyReviewedNewConceptToday) {
    const nextUnreviewed =
      unreviewedStartedLevels[0] ??
      (frontierLevel && !conceptProgressMap[frontierLevel.slug] ? frontierLevel : null);
    if (nextUnreviewed && !dueConcepts.some((l) => l.slug === nextUnreviewed.slug)) {
      dueConcepts.push(nextUnreviewed);
    }
  }

  // 7-day schedule forecast (today + next 6 days)
  const forecast: DailyScheduleDay[] = [];
  let remainingUnseenPool = Math.max(0, allUnseenEligible.length - newProblems.length);
  for (let i = 0; i < 7; i++) {
    const dateKey = addDays(effectiveToday, i);
    if (i === 0) {
      forecast.push({
        dateKey,
        dueProblems: dueReviews,
        dueConcepts,
        newProblemsTarget: newProblems.length,
      });
      continue;
    }
    const dayProblems: LoadedProblem[] = [];
    const dayConcepts: LoadedLevel[] = [];
    for (const lvl of publishedLevels) {
      for (const prob of lvl.problems) {
        if (progressMap[prob.id]?.dueAt === dateKey) dayProblems.push(prob);
      }
      if (conceptProgressMap[lvl.slug]?.dueAt === dateKey) {
        dayConcepts.push(lvl);
      }
    }
    const dayNew = Math.min(goalCount, remainingUnseenPool);
    remainingUnseenPool = Math.max(0, remainingUnseenPool - dayNew);
    forecast.push({
      dateKey,
      dueProblems: dayProblems,
      dueConcepts: dayConcepts,
      newProblemsTarget: dayNew,
    });
  }

  const allPublishedDone =
    unlockedLevels.length === publishedLevels.length &&
    allUnseenEligible.length === 0;

  return {
    dateKey: effectiveToday,
    dailyGoal: goalCount,
    conceptLevel: frontierLevel,
    dailyGotcha,
    dueReviews,
    newProblems,
    dueConcepts,
    completedNewToday,
    completedReviewsToday,
    completedConceptsToday,
    remainingProblemCount: dueReviews.length + newProblems.length,
    forecast,
    allPublishedDone,
  };
}
