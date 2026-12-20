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
}

export interface ProblemProgress {
  problemId: string;
  rating: MasteryRating;
  ease: number;
  repetitions: number;
  intervalDays: number;
  dueAt: string; // YYYY-MM-DD (local date)
  lastRatedAt: string; // ISO timestamp
  hintsRevealed: number; // 0..3 max ever used on latest attempt
  solutionViewed: boolean;
  history: RatingEvent[];
}

export interface UserPreferences {
  pathMode: PathMode;
  selectedLanguage: string;
  mentorOverride: boolean;
  theme: 'dark' | 'light';
  /** Tracks whether the user explicitly toggled theme (defaults to crisp white). */
  themeExplicit?: boolean;
  activeLevelSlug: string;
  bonusVaultExpanded: boolean;
}

export interface ProgressStateV1 {
  schemaVersion: 1;
  updatedAt: string;
  xp: number;
  problems: Record<string, ProblemProgress>;
  /** Map of local date YYYY-MM-DD -> count of ratings logged */
  activityByDate: Record<string, number>;
  preferences: UserPreferences;
}
