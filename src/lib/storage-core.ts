import type {
  ConceptRating,
  DailyGoal,
  MasteryRating,
  ProgressStateV1,
  UserPreferences,
} from '../types/progress';

export const STORAGE_KEY = 'algoquest.state.v1';

const VALID_RATINGS = new Set<MasteryRating>([
  'solved_alone',
  'solved_hint',
  'read_editorial',
  'revisit_later',
]);

const VALID_CONCEPT_RATINGS = new Set<ConceptRating>(['got_it', 'fuzzy', 'forgot']);

const VALID_DAILY_GOALS = new Set<number>([1, 2, 3, 4, 5]);

export interface StorageConfig {
  defaultLevelSlug: string;
  validLevelSlugs: string[];
  defaultLanguage: string;
  activeLanguages: string[];
}

export function createDefaultStateWithConfig(cfg: StorageConfig): ProgressStateV1 {
  return {
    schemaVersion: 1,
    updatedAt: new Date().toISOString(),
    problems: {},
    concepts: {},
    preferences: {
      pathMode: 'core',
      selectedLanguage: cfg.defaultLanguage,
      mentorOverride: true,
      gatesExplicit: false,
      dailyGoal: 2,
      theme: 'light',
      themeExplicit: false,
      activeLevelSlug: cfg.defaultLevelSlug,
      bonusVaultExpanded: false,
    },
  };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/**
 * Validates and migrates a v1 JSON backup payload.
 * Legacy fields (`xp`, `activityByDate`) are tolerated and gracefully dropped.
 */
export function validateAndMigrateStateWithConfig(
  raw: unknown,
  cfg: StorageConfig
): { ok: true; state: ProgressStateV1 } | { ok: false; error: string } {
  if (!isRecord(raw)) {
    return { ok: false, error: 'Backup JSON must be an object.' };
  }
  const version = raw.schemaVersion;
  if (version !== 1) {
    return { ok: false, error: `Unsupported schemaVersion: ${String(version)}. Expected 1.` };
  }

  const defaults = createDefaultStateWithConfig(cfg);
  const problemsOut: ProgressStateV1['problems'] = {};

  if (raw.problems !== undefined) {
    if (!isRecord(raw.problems)) {
      return { ok: false, error: 'Field "problems" must be an object map.' };
    }
    for (const [id, entry] of Object.entries(raw.problems)) {
      if (!isRecord(entry)) {
        return { ok: false, error: `Problem entry "${id}" must be an object.` };
      }
      const rating = entry.rating as MasteryRating;
      if (!VALID_RATINGS.has(rating)) {
        return { ok: false, error: `Invalid mastery rating "${String(entry.rating)}" on "${id}".` };
      }
      if (typeof entry.dueAt !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(entry.dueAt)) {
        return { ok: false, error: `Invalid dueAt date on "${id}".` };
      }
      problemsOut[id] = {
        problemId: id,
        rating,
        ease: typeof entry.ease === 'number' && Number.isFinite(entry.ease) ? entry.ease : 2.5,
        repetitions:
          typeof entry.repetitions === 'number' && entry.repetitions >= 0
            ? Math.floor(entry.repetitions)
            : 0,
        intervalDays:
          typeof entry.intervalDays === 'number' && entry.intervalDays >= 1
            ? Math.floor(entry.intervalDays)
            : 1,
        dueAt: entry.dueAt,
        lastRatedAt:
          typeof entry.lastRatedAt === 'string' ? entry.lastRatedAt : new Date().toISOString(),
        hintsRevealed:
          typeof entry.hintsRevealed === 'number'
            ? Math.max(0, Math.min(3, Math.floor(entry.hintsRevealed)))
            : 0,
        solutionViewed: Boolean(entry.solutionViewed),
        tagsRevealed: Boolean(entry.tagsRevealed),
        history: Array.isArray(entry.history)
          ? entry.history
              .filter(isRecord)
              .filter((h) => typeof h.at === 'string' && VALID_RATINGS.has(h.rating as MasteryRating))
              .map((h) => {
                const snap = h.prevSnapshot;
                const parsedSnap =
                  snap === null
                    ? null
                    : isRecord(snap) &&
                        VALID_RATINGS.has(snap.rating as MasteryRating) &&
                        typeof snap.ease === 'number' &&
                        typeof snap.repetitions === 'number' &&
                        typeof snap.intervalDays === 'number' &&
                        typeof snap.dueAt === 'string'
                      ? {
                          rating: snap.rating as MasteryRating,
                          ease: snap.ease,
                          repetitions: snap.repetitions,
                          intervalDays: snap.intervalDays,
                          dueAt: snap.dueAt,
                        }
                      : undefined;
                return {
                  at: h.at as string,
                  rating: h.rating as MasteryRating,
                  intervalDays: typeof h.intervalDays === 'number' ? h.intervalDays : 1,
                  ...(parsedSnap !== undefined ? { prevSnapshot: parsedSnap } : {}),
                };
              })
          : [],
      };
    }
  }

  const conceptsOut: ProgressStateV1['concepts'] = {};
  if (raw.concepts !== undefined) {
    if (!isRecord(raw.concepts)) {
      return { ok: false, error: 'Field "concepts" must be an object map.' };
    }
    for (const [slug, entry] of Object.entries(raw.concepts)) {
      if (!isRecord(entry)) {
        return { ok: false, error: `Concept entry "${slug}" must be an object.` };
      }
      const rating = entry.rating as ConceptRating;
      if (!VALID_CONCEPT_RATINGS.has(rating)) {
        return { ok: false, error: `Invalid concept rating "${String(entry.rating)}" on "${slug}".` };
      }
      if (typeof entry.dueAt !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(entry.dueAt)) {
        return { ok: false, error: `Invalid concept dueAt date on "${slug}".` };
      }
      conceptsOut[slug] = {
        levelSlug: slug,
        rating,
        ease: typeof entry.ease === 'number' && Number.isFinite(entry.ease) ? entry.ease : 2.5,
        repetitions:
          typeof entry.repetitions === 'number' && entry.repetitions >= 0
            ? Math.floor(entry.repetitions)
            : 0,
        intervalDays:
          typeof entry.intervalDays === 'number' && entry.intervalDays >= 1
            ? Math.floor(entry.intervalDays)
            : 1,
        dueAt: entry.dueAt,
        lastRatedAt:
          typeof entry.lastRatedAt === 'string' ? entry.lastRatedAt : new Date().toISOString(),
        history: Array.isArray(entry.history)
          ? entry.history
              .filter(isRecord)
              .filter(
                (h) => typeof h.at === 'string' && VALID_CONCEPT_RATINGS.has(h.rating as ConceptRating)
              )
              .map((h) => {
                const snap = h.prevSnapshot;
                const parsedSnap =
                  snap === null
                    ? null
                    : isRecord(snap) &&
                        VALID_CONCEPT_RATINGS.has(snap.rating as ConceptRating) &&
                        typeof snap.ease === 'number' &&
                        typeof snap.repetitions === 'number' &&
                        typeof snap.intervalDays === 'number' &&
                        typeof snap.dueAt === 'string'
                      ? {
                          rating: snap.rating as ConceptRating,
                          ease: snap.ease,
                          repetitions: snap.repetitions,
                          intervalDays: snap.intervalDays,
                          dueAt: snap.dueAt,
                        }
                      : undefined;
                return {
                  at: h.at as string,
                  rating: h.rating as ConceptRating,
                  intervalDays: typeof h.intervalDays === 'number' ? h.intervalDays : 1,
                  ...(parsedSnap !== undefined ? { prevSnapshot: parsedSnap } : {}),
                };
              })
          : [],
      };
    }
  }

  const prefsIn = isRecord(raw.preferences) ? raw.preferences : {};
  const activeSlug =
    typeof prefsIn.activeLevelSlug === 'string' && cfg.validLevelSlugs.includes(prefsIn.activeLevelSlug)
      ? prefsIn.activeLevelSlug
      : defaults.preferences.activeLevelSlug;

  const themeExplicit = Boolean(prefsIn.themeExplicit);
  const gatesExplicit = Boolean(prefsIn.gatesExplicit);
  const dailyGoalRaw = prefsIn.dailyGoal;
  const dailyGoal: DailyGoal =
    typeof dailyGoalRaw === 'number' && VALID_DAILY_GOALS.has(dailyGoalRaw)
      ? (dailyGoalRaw as DailyGoal)
      : 2;
  const preferences: UserPreferences = {
    pathMode: prefsIn.pathMode === 'full' ? 'full' : 'core',
    selectedLanguage:
      typeof prefsIn.selectedLanguage === 'string' &&
      cfg.activeLanguages.includes(prefsIn.selectedLanguage)
        ? prefsIn.selectedLanguage
        : cfg.defaultLanguage,
    // Default to everything open (no lock gates) for solo self-study unless explicitly turned on.
    mentorOverride: gatesExplicit ? Boolean(prefsIn.mentorOverride) : true,
    gatesExplicit,
    dailyGoal,
    theme: themeExplicit && prefsIn.theme === 'dark' ? 'dark' : 'light',
    themeExplicit,
    activeLevelSlug: activeSlug,
    bonusVaultExpanded: Boolean(prefsIn.bonusVaultExpanded),
  };

  return {
    ok: true,
    state: {
      schemaVersion: 1,
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
      problems: problemsOut,
      concepts: conceptsOut,
      preferences,
    },
  };
}
