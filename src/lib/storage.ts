import { manifest, publishedLevels } from './content';
import { addDays, toLocalDateKey } from './sm2';
import type { MasteryRating, ProgressStateV1, UserPreferences } from '../types/progress';

const STORAGE_KEY = 'algoquest.state.v1';

const VALID_RATINGS = new Set<MasteryRating>([
  'solved_alone',
  'solved_hint',
  'read_editorial',
  'revisit_later',
]);

export function createDefaultState(): ProgressStateV1 {
  const defaultLevel = publishedLevels[0]?.slug ?? 'hello-world-logic';
  return {
    schemaVersion: 1,
    updatedAt: new Date().toISOString(),
    xp: 0,
    problems: {},
    activityByDate: {},
    preferences: {
      pathMode: 'core',
      selectedLanguage: manifest.defaultLanguage,
      mentorOverride: false,
      theme: 'light',
      themeExplicit: false,
      activeLevelSlug: defaultLevel,
      bonusVaultExpanded: false,
    },
  };
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

export function validateAndMigrateState(raw: unknown): { ok: true; state: ProgressStateV1 } | { ok: false; error: string } {
  if (!isRecord(raw)) {
    return { ok: false, error: 'Backup JSON must be an object.' };
  }
  const version = raw.schemaVersion;
  if (version !== 1) {
    return { ok: false, error: `Unsupported schemaVersion: ${String(version)}. Expected 1.` };
  }

  const defaults = createDefaultState();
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
        repetitions: typeof entry.repetitions === 'number' && entry.repetitions >= 0 ? Math.floor(entry.repetitions) : 0,
        intervalDays: typeof entry.intervalDays === 'number' && entry.intervalDays >= 1 ? Math.floor(entry.intervalDays) : 1,
        dueAt: entry.dueAt,
        lastRatedAt: typeof entry.lastRatedAt === 'string' ? entry.lastRatedAt : new Date().toISOString(),
        hintsRevealed: typeof entry.hintsRevealed === 'number' ? Math.max(0, Math.min(3, Math.floor(entry.hintsRevealed))) : 0,
        solutionViewed: Boolean(entry.solutionViewed),
        history: Array.isArray(entry.history)
          ? entry.history
              .filter(isRecord)
              .filter((h) => typeof h.at === 'string' && VALID_RATINGS.has(h.rating as MasteryRating))
              .map((h) => ({
                at: h.at as string,
                rating: h.rating as MasteryRating,
                intervalDays: typeof h.intervalDays === 'number' ? h.intervalDays : 1,
              }))
          : [],
      };
    }
  }

  const activityOut: Record<string, number> = {};
  if (isRecord(raw.activityByDate)) {
    for (const [k, v] of Object.entries(raw.activityByDate)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === 'number' && v > 0) {
        activityOut[k] = Math.floor(v);
      }
    }
  }

  const prefsIn = isRecord(raw.preferences) ? raw.preferences : {};
  const activeSlug =
    typeof prefsIn.activeLevelSlug === 'string' &&
    publishedLevels.some((l) => l.slug === prefsIn.activeLevelSlug)
      ? prefsIn.activeLevelSlug
      : defaults.preferences.activeLevelSlug;

  const themeExplicit = Boolean(prefsIn.themeExplicit);
  const preferences: UserPreferences = {
    pathMode: prefsIn.pathMode === 'full' ? 'full' : 'core',
    selectedLanguage:
      typeof prefsIn.selectedLanguage === 'string' &&
      manifest.languages.some((l) => l.id === prefsIn.selectedLanguage && l.status === 'active')
        ? prefsIn.selectedLanguage
        : manifest.defaultLanguage,
    mentorOverride: Boolean(prefsIn.mentorOverride),
    // Default visitors (including pre-redesign auto-dark sessions) to pure white unless toggled explicitly.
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
      xp: typeof raw.xp === 'number' && Number.isFinite(raw.xp) && raw.xp >= 0 ? Math.floor(raw.xp) : 0,
      problems: problemsOut,
      activityByDate: activityOut,
      preferences,
    },
  };
}

export function loadState(): ProgressStateV1 {
  try {
    const rawStr = window.localStorage.getItem(STORAGE_KEY);
    if (!rawStr) return createDefaultState();
    const parsed: unknown = JSON.parse(rawStr);
    const res = validateAndMigrateState(parsed);
    return res.ok ? res.state : createDefaultState();
  } catch {
    return createDefaultState();
  }
}

export function saveState(state: ProgressStateV1): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function exportStateAsJson(state: ProgressStateV1): void {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `algoquest-backup-${toLocalDateKey()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function computeStreak(activityByDate: Record<string, number>, todayKey: string = toLocalDateKey()): number {
  let streak = 0;
  let cursor = activityByDate[todayKey] ? todayKey : addDays(todayKey, -1);
  while (activityByDate[cursor] && activityByDate[cursor]! > 0) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}
