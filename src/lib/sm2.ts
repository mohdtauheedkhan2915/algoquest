import type { ConceptProgress, ConceptRating, MasteryRating, ProblemProgress } from '../types/progress';

export interface RatingMeta {
  id: MasteryRating;
  label: string;
  shortLabel: string;
  description: string;
  creditLabel: string;
  grantsMasteryCredit: boolean;
  clearsBossGate: boolean;
  toneClass: string;
  badgeClass: string;
}

export const RATING_ORDER: MasteryRating[] = [
  'solved_alone',
  'solved_hint',
  'read_editorial',
  'revisit_later',
];

export const RATING_META: Record<MasteryRating, RatingMeta> = {
  solved_alone: {
    id: 'solved_alone',
    label: 'Solved Alone',
    shortLabel: 'Alone',
    description: 'Full credit · high retention interval',
    creditLabel: 'Mastered',
    grantsMasteryCredit: true,
    clearsBossGate: true,
    toneClass:
      'border-teal-300 bg-teal-50 text-teal-900 hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/45 dark:text-teal-200 dark:hover:bg-teal-950/75',
    badgeClass:
      'border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-800 dark:bg-teal-950/55 dark:text-teal-300',
  },
  solved_hint: {
    id: 'solved_hint',
    label: 'Solved w/ Hint',
    shortLabel: 'w/ Hint',
    description: 'Assisted credit · reinforces recall soon',
    creditLabel: 'Assisted',
    grantsMasteryCredit: true,
    clearsBossGate: true,
    toneClass:
      'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/45 dark:text-amber-200 dark:hover:bg-amber-950/75',
    badgeClass:
      'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/55 dark:text-amber-300',
  },
  read_editorial: {
    id: 'read_editorial',
    label: 'Read Editorial',
    shortLabel: 'Editorial',
    description: 'No mastery credit yet · retry soon',
    creditLabel: 'Learning',
    grantsMasteryCredit: false,
    clearsBossGate: false,
    toneClass:
      'border-purple-300 bg-purple-50 text-purple-900 hover:bg-purple-100 dark:border-purple-800 dark:bg-purple-950/45 dark:text-purple-200 dark:hover:bg-purple-950/75',
    badgeClass:
      'border-purple-200 bg-purple-50 text-purple-800 dark:border-purple-800 dark:bg-purple-950/55 dark:text-purple-300',
  },
  revisit_later: {
    id: 'revisit_later',
    label: 'Revisit Later',
    shortLabel: 'Revisit',
    description: 'Queued back into your review deck',
    creditLabel: 'Queued',
    grantsMasteryCredit: false,
    clearsBossGate: false,
    toneClass:
      'border-rose-300 bg-rose-50 text-rose-900 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/45 dark:text-rose-200 dark:hover:bg-rose-950/75',
    badgeClass:
      'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800 dark:bg-rose-950/55 dark:text-rose-300',
  },
};

export function toLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isoToLocalDateKey(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso.slice(0, 10);
  return toLocalDateKey(dt);
}

export function addDays(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y ?? 2026, (m ?? 1) - 1, d ?? 1);
  dt.setDate(dt.getDate() + days);
  return toLocalDateKey(dt);
}

export function daysBetween(fromKey: string, toKey: string): number {
  const [y1, m1, d1] = fromKey.split('-').map(Number);
  const [y2, m2, d2] = toKey.split('-').map(Number);
  const a = new Date(y1 ?? 2026, (m1 ?? 1) - 1, d1 ?? 1);
  const b = new Date(y2 ?? 2026, (m2 ?? 1) - 1, d2 ?? 1);
  return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
}

export interface Sm2Baseline {
  ease: number;
  repetitions: number;
  intervalDays: number;
}

/**
 * Resolves the SM-2 baseline to score against.
 * If the problem was already rated on `todayKey`, rewind to the pre-today snapshot
 * so re-rating on the same day replaces today's decision instead of stacking repetitions.
 */
export function resolveSm2Baseline(
  prev: ProblemProgress | undefined,
  todayKey: string
): { baseline: Sm2Baseline; replacedToday: boolean; prevSnapshot: ProblemProgress['history'][number]['prevSnapshot'] } {
  if (!prev) {
    return {
      baseline: { ease: 2.5, repetitions: 0, intervalDays: 0 },
      replacedToday: false,
      prevSnapshot: null,
    };
  }

  const lastDateKey = isoToLocalDateKey(prev.lastRatedAt);
  if (lastDateKey === todayKey) {
    const lastEvent = prev.history[prev.history.length - 1];
    if (lastEvent && 'prevSnapshot' in lastEvent) {
      const snap = lastEvent.prevSnapshot;
      if (snap === null) {
        return {
          baseline: { ease: 2.5, repetitions: 0, intervalDays: 0 },
          replacedToday: true,
          prevSnapshot: null,
        };
      }
      if (snap) {
        return {
          baseline: {
            ease: snap.ease,
            repetitions: snap.repetitions,
            intervalDays: snap.intervalDays,
          },
          replacedToday: true,
          prevSnapshot: snap,
        };
      }
    }
    // Legacy record rated today without prevSnapshot: treat as fresh/neutral rather than stacking
    return {
      baseline: { ease: 2.5, repetitions: 0, intervalDays: 0 },
      replacedToday: true,
      prevSnapshot: null,
    };
  }

  return {
    baseline: {
      ease: prev.ease,
      repetitions: prev.repetitions,
      intervalDays: prev.intervalDays,
    },
    replacedToday: false,
    prevSnapshot: {
      rating: prev.rating,
      ease: prev.ease,
      repetitions: prev.repetitions,
      intervalDays: prev.intervalDays,
      dueAt: prev.dueAt,
    },
  };
}

export function computeSm2Lite(
  prev: ProblemProgress | undefined,
  rating: MasteryRating,
  todayKey: string = toLocalDateKey()
): {
  ease: number;
  repetitions: number;
  intervalDays: number;
  dueAt: string;
  replacedToday: boolean;
  prevSnapshot: ProblemProgress['history'][number]['prevSnapshot'];
} {
  const { baseline, replacedToday, prevSnapshot } = resolveSm2Baseline(prev, todayKey);
  const prevEase = baseline.ease;
  const prevReps = baseline.repetitions;
  const prevInterval = baseline.intervalDays;

  let ease = prevEase;
  let repetitions = prevReps;
  let intervalDays = 1;

  if (rating === 'solved_alone') {
    // SM-2 lite: 14d -> 21d -> scaled by ease (~35d+)
    repetitions = prevReps + 1;
    ease = Math.min(3.0, Math.round((prevEase + 0.1) * 100) / 100);
    if (prevReps === 0 || prevInterval < 7) {
      intervalDays = 14;
    } else if (prevReps === 1 || prevInterval < 18) {
      intervalDays = 21;
    } else {
      intervalDays = Math.min(120, Math.round(prevInterval * ease));
    }
  } else if (rating === 'solved_hint') {
    repetitions = Math.max(1, prevReps);
    ease = Math.max(1.3, Math.round((prevEase - 0.12) * 100) / 100);
    if (prevInterval <= 5) {
      intervalDays = 5;
    } else {
      intervalDays = Math.min(30, Math.max(5, Math.round(prevInterval * 0.75)));
    }
  } else if (rating === 'read_editorial') {
    // Honest reset: no mastery credit yet, come back in 2 days
    repetitions = 0;
    ease = Math.max(1.3, Math.round((prevEase - 0.2) * 100) / 100);
    intervalDays = 2;
  } else {
    // revisit_later: short queue nudge (tomorrow)
    repetitions = 0;
    ease = Math.max(1.3, prevEase);
    intervalDays = 1;
  }

  return {
    ease,
    repetitions,
    intervalDays,
    dueAt: addDays(todayKey, intervalDays),
    replacedToday,
    prevSnapshot,
  };
}

export function previewIntervals(
  prev: ProblemProgress | undefined,
  todayKey: string = toLocalDateKey()
): Record<MasteryRating, number> {
  return {
    solved_alone: computeSm2Lite(prev, 'solved_alone', todayKey).intervalDays,
    solved_hint: computeSm2Lite(prev, 'solved_hint', todayKey).intervalDays,
    read_editorial: computeSm2Lite(prev, 'read_editorial', todayKey).intervalDays,
    revisit_later: computeSm2Lite(prev, 'revisit_later', todayKey).intervalDays,
  };
}

export function isMastered(progress: ProblemProgress | undefined): boolean {
  if (!progress) return false;
  return RATING_META[progress.rating].grantsMasteryCredit;
}

export function isDueForReview(
  progress: ProblemProgress | undefined,
  todayKey: string = toLocalDateKey()
): boolean {
  if (!progress) return false;
  return progress.dueAt <= todayKey;
}

export function recommendRating(meta: {
  hintsRevealed: number;
  solutionViewed: boolean;
  tagsRevealed: boolean;
}): MasteryRating {
  if (meta.solutionViewed) return 'read_editorial';
  if (meta.hintsRevealed > 0 || meta.tagsRevealed) return 'solved_hint';
  return 'solved_alone';
}

export interface ConceptRatingMeta {
  id: ConceptRating;
  label: string;
  mappedRating: MasteryRating;
  toneClass: string;
}

export const CONCEPT_RATING_ORDER: ConceptRating[] = ['got_it', 'fuzzy', 'forgot'];

export const CONCEPT_RATING_META: Record<ConceptRating, ConceptRatingMeta> = {
  got_it: {
    id: 'got_it',
    label: 'Got it',
    mappedRating: 'solved_alone',
    toneClass: RATING_META.solved_alone.toneClass,
  },
  fuzzy: {
    id: 'fuzzy',
    label: 'Fuzzy',
    mappedRating: 'solved_hint',
    toneClass: RATING_META.solved_hint.toneClass,
  },
  forgot: {
    id: 'forgot',
    label: 'Forgot',
    mappedRating: 'read_editorial',
    toneClass: RATING_META.read_editorial.toneClass,
  },
};

function conceptToProblemProxy(prev: ConceptProgress | undefined): ProblemProgress | undefined {
  if (!prev) return undefined;
  return {
    problemId: prev.levelSlug,
    rating: CONCEPT_RATING_META[prev.rating].mappedRating,
    ease: prev.ease,
    repetitions: prev.repetitions,
    intervalDays: prev.intervalDays,
    dueAt: prev.dueAt,
    lastRatedAt: prev.lastRatedAt,
    hintsRevealed: 0,
    solutionViewed: false,
    history: prev.history.map((h) => ({
      at: h.at,
      rating: CONCEPT_RATING_META[h.rating].mappedRating,
      intervalDays: h.intervalDays,
      ...(h.prevSnapshot !== undefined
        ? {
            prevSnapshot: h.prevSnapshot
              ? {
                  rating: CONCEPT_RATING_META[h.prevSnapshot.rating].mappedRating,
                  ease: h.prevSnapshot.ease,
                  repetitions: h.prevSnapshot.repetitions,
                  intervalDays: h.prevSnapshot.intervalDays,
                  dueAt: h.prevSnapshot.dueAt,
                }
              : null,
          }
        : {}),
    })),
  };
}

export function computeConceptSm2Lite(
  prev: ConceptProgress | undefined,
  rating: ConceptRating,
  todayKey: string = toLocalDateKey()
): {
  ease: number;
  repetitions: number;
  intervalDays: number;
  dueAt: string;
  replacedToday: boolean;
  prevSnapshot: ConceptProgress['history'][number]['prevSnapshot'];
} {
  const mapped = CONCEPT_RATING_META[rating].mappedRating;
  const proxy = conceptToProblemProxy(prev);
  const res = computeSm2Lite(proxy, mapped, todayKey);

  let prevSnapshot: ConceptProgress['history'][number]['prevSnapshot'] = null;
  if (prev) {
    const lastDateKey = isoToLocalDateKey(prev.lastRatedAt);
    if (lastDateKey === todayKey) {
      const lastEvent = prev.history[prev.history.length - 1];
      prevSnapshot = lastEvent && 'prevSnapshot' in lastEvent ? (lastEvent.prevSnapshot ?? null) : null;
    } else {
      prevSnapshot = {
        rating: prev.rating,
        ease: prev.ease,
        repetitions: prev.repetitions,
        intervalDays: prev.intervalDays,
        dueAt: prev.dueAt,
      };
    }
  }

  return {
    ease: res.ease,
    repetitions: res.repetitions,
    intervalDays: res.intervalDays,
    dueAt: res.dueAt,
    replacedToday: res.replacedToday,
    prevSnapshot,
  };
}

export function previewConceptIntervals(
  prev: ConceptProgress | undefined,
  todayKey: string = toLocalDateKey()
): Record<ConceptRating, number> {
  return {
    got_it: computeConceptSm2Lite(prev, 'got_it', todayKey).intervalDays,
    fuzzy: computeConceptSm2Lite(prev, 'fuzzy', todayKey).intervalDays,
    forgot: computeConceptSm2Lite(prev, 'forgot', todayKey).intervalDays,
  };
}

export function isConceptDueForReview(
  progress: ConceptProgress | undefined,
  todayKey: string = toLocalDateKey()
): boolean {
  if (!progress) return false;
  return progress.dueAt <= todayKey;
}

export function formatScheduleDayLabel(dateKey: string, todayKey: string): string {
  const diff = daysBetween(todayKey, dateKey);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y ?? 2026, (m ?? 1) - 1, d ?? 1);
  return dt.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}
