export type MasteryRating =
  | 'solved_alone'
  | 'solved_hint'
  | 'read_editorial'
  | 'revisit_later';

export type PathMode = 'core' | 'full';

export type ScreenId = 'quest' | 'tree' | 'guide' | 'progress';

export interface RatingEvent {
  at: string;
  rating: MasteryRating;
  intervalDays: number;
  /** Optional snapshot of state BEFORE this event so same-day re-ratings can replace cleanly. */
  prevSnapshot?: {
    rating: MasteryRating;
    ease: number;
    repetitions: number;
    intervalDays: number;
    dueAt: string;
  } | null;
}

export interface ProblemProgress {
  problemId: string;
  rating: MasteryRating;
  ease: number;
  repetitions: number;
  intervalDays: number;
  dueAt: string; // YYYY-MM-DD (local date)
  lastRatedAt: string; // ISO timestamp
  hintsRevealed: number; // 0..3 max used on latest/recorded attempt
  solutionViewed: boolean;
  tagsRevealed?: boolean;
  history: RatingEvent[];
}

export interface UserPreferences {
  pathMode: PathMode;
  selectedLanguage: string;
  mentorOverride: boolean;
  /** Tracks whether the user explicitly toggled lock gates (defaults to open-all for solo study). */
  gatesExplicit?: boolean;
  dailyGoal: 1 | 2 | 3;
  theme: 'dark' | 'light';
  /** Tracks whether the user explicitly toggled theme (defaults to crisp white). */
  themeExplicit?: boolean;
  activeLevelSlug: string;
  bonusVaultExpanded: boolean;
}

export interface ProgressStateV1 {
  schemaVersion: 1;
  updatedAt: string;
  problems: Record<string, ProblemProgress>;
  preferences: UserPreferences;
}
