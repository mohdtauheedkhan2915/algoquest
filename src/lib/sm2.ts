import type { MasteryRating, ProblemProgress } from '../types/progress';

export interface RatingMeta {
  id: MasteryRating;
  label: string;
  shortLabel: string;
  description: string;
  creditLabel: string;
  grantsMasteryCredit: boolean;
  clearsBossGate: boolean;
  baseXp: number;
  bossBonusXp: number;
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
    baseXp: 40,
    bossBonusXp: 35,
    toneClass:
      'border-emerald-700/25 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 dark:border-emerald-500/35 dark:bg-emerald-950/40 dark:text-emerald-200 dark:hover:bg-emerald-950/70',
    badgeClass:
      'border-emerald-700/20 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-300',
  },
  solved_hint: {
    id: 'solved_hint',
    label: 'Solved w/ Hint',
    shortLabel: 'w/ Hint',
    description: 'Assisted credit · reinforces recall soon',
    creditLabel: 'Assisted',
    grantsMasteryCredit: true,
    clearsBossGate: true,
    baseXp: 25,
    bossBonusXp: 20,
    toneClass:
      'border-amber-700/25 bg-amber-50 text-amber-900 hover:bg-amber-100 dark:border-amber-500/35 dark:bg-amber-950/40 dark:text-amber-200 dark:hover:bg-amber-950/70',
    badgeClass:
      'border-amber-700/20 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/50 dark:text-amber-300',
  },
  read_editorial: {
    id: 'read_editorial',
    label: 'Read Editorial',
    shortLabel: 'Editorial',
    description: 'No mastery credit yet · retry soon',
    creditLabel: 'Learning',
    grantsMasteryCredit: false,
    clearsBossGate: false,
    baseXp: 10,
    bossBonusXp: 0,
    toneClass:
      'border-line-strong bg-surface-elevated text-ink hover:bg-surface-muted dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800',
    badgeClass:
      'border-line bg-surface-muted text-ink-muted dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-300',
  },
  revisit_later: {
    id: 'revisit_later',
    label: 'Revisit Later',
    shortLabel: 'Revisit',
    description: 'Queued back into your review deck',
    creditLabel: 'Queued',
    grantsMasteryCredit: false,
    clearsBossGate: false,
    baseXp: 0,
    bossBonusXp: 0,
    toneClass:
      'border-rose-700/25 bg-rose-50 text-rose-900 hover:bg-rose-100 dark:border-rose-500/35 dark:bg-rose-950/40 dark:text-rose-200 dark:hover:bg-rose-950/70',
    badgeClass:
      'border-rose-700/20 bg-rose-50 text-rose-800 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-300',
  },
};

export function toLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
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

export function computeSm2Lite(
  prev: ProblemProgress | undefined,
  rating: MasteryRating,
  todayKey: string = toLocalDateKey()
): { ease: number; repetitions: number; intervalDays: number; dueAt: string } {
  const prevEase = prev?.ease ?? 2.5;
  const prevReps = prev?.repetitions ?? 0;
  const prevInterval = prev?.intervalDays ?? 0;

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
  };
}

export function previewIntervals(prev: ProblemProgress | undefined, todayKey: string = toLocalDateKey()): Record<MasteryRating, number> {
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

export function isDueForReview(progress: ProblemProgress | undefined, todayKey: string = toLocalDateKey()): boolean {
  if (!progress) return false;
  return progress.dueAt <= todayKey;
}

export function computeXpGain(
  prev: ProblemProgress | undefined,
  rating: MasteryRating,
  isBoss: boolean
): number {
  const meta = RATING_META[rating];
  if (!prev) {
    return meta.baseXp + (isBoss ? meta.bossBonusXp : 0);
  }
  const prevMeta = RATING_META[prev.rating];
  // Reward upgrades cleanly and give small spaced-repetition review XP
  if (!prevMeta.grantsMasteryCredit && meta.grantsMasteryCredit) {
    return meta.baseXp + (isBoss ? meta.bossBonusXp : 0);
  }
  if (prev.rating === 'solved_hint' && rating === 'solved_alone') {
    return 20 + (isBoss ? 15 : 0);
  }
  return meta.grantsMasteryCredit ? 12 : 5;
}
