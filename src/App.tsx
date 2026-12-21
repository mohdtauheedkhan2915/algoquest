import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ProblemFocusDrawer } from './components/ProblemFocusDrawer';
import { TopNav } from './components/TopNav';
import { LevelGuide } from './components/screens/LevelGuide';
import { ProgressBackup } from './components/screens/ProgressBackup';
import { SkillTree } from './components/screens/SkillTree';
import { TodaysQuest } from './components/screens/TodaysQuest';
import { problemById } from './lib/content';
import { computeSm2Lite, isDueForReview, RATING_META, toLocalDateKey } from './lib/sm2';
import { createDefaultState, loadState, saveState } from './lib/storage';
import type { LoadedProblem } from './types/content';
import type { MasteryRating, PathMode, ProgressStateV1, ScreenId } from './types/progress';

export function App() {
  const [state, setState] = useState<ProgressStateV1>(() => loadState());
  const [activeScreen, setActiveScreen] = useState<ScreenId>('quest');
  const [focusedProblemId, setFocusedProblemId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [todayKey, setTodayKey] = useState<string>(() => toLocalDateKey());
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.preferences.theme]);

  // Keep todayKey fresh across midnight and tab wakeups
  useEffect(() => {
    const syncDate = () => {
      const next = toLocalDateKey();
      setTodayKey((prev) => (prev === next ? prev : next));
    };
    const interval = window.setInterval(syncDate, 60_000);
    document.addEventListener('visibilitychange', syncDate);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', syncDate);
    };
  }, []);

  // Cleanup toast timer on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (focusedProblemId) return;
      if (e.key === '1') setActiveScreen('quest');
      if (e.key === '2') setActiveScreen('tree');
      if (e.key === '3') setActiveScreen('guide');
      if (e.key === '4') setActiveScreen('progress');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [focusedProblemId]);

  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  const dueCount = useMemo(
    () => Object.values(state.problems).filter((p) => isDueForReview(p, todayKey)).length,
    [state.problems, todayKey]
  );

  const focusedProblem = focusedProblemId ? problemById.get(focusedProblemId) ?? null : null;

  const handleOpenProblem = (problem: LoadedProblem) => {
    setFocusedProblemId(problem.id);
  };

  const handleOpenLevelGuide = (slug: string) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, activeLevelSlug: slug },
    }));
    setActiveScreen('guide');
  };

  const handleRateProblem = (
    problem: LoadedProblem,
    rating: MasteryRating,
    meta: { hintsRevealed: number; solutionViewed: boolean; tagsRevealed: boolean }
  ) => {
    const now = new Date().toISOString();
    const dayKey = toLocalDateKey();
    setTodayKey(dayKey);

    // Compute side-effect message OUTSIDE setState updater (StrictMode-safe)
    const existing = state.problems[problem.id];
    const sm2 = computeSm2Lite(existing, rating, dayKey);
    const bossClearedNow =
      problem.isBoss &&
      RATING_META[rating].clearsBossGate &&
      !(existing && RATING_META[existing.rating].clearsBossGate);

    setState((prev) => {
      const prevEntry = prev.problems[problem.id];
      const computed = computeSm2Lite(prevEntry, rating, dayKey);
      const historyBase = prevEntry?.history ?? [];
      const nextHistory =
        computed.replacedToday && historyBase.length > 0
          ? [
              ...historyBase.slice(0, -1),
              {
                at: now,
                rating,
                intervalDays: computed.intervalDays,
                prevSnapshot: computed.prevSnapshot,
              },
            ]
          : [
              ...historyBase,
              {
                at: now,
                rating,
                intervalDays: computed.intervalDays,
                prevSnapshot: computed.prevSnapshot,
              },
            ];

      return {
        ...prev,
        updatedAt: now,
        problems: {
          ...prev.problems,
          [problem.id]: {
            problemId: problem.id,
            rating,
            ease: computed.ease,
            repetitions: computed.repetitions,
            intervalDays: computed.intervalDays,
            dueAt: computed.dueAt,
            lastRatedAt: now,
            hintsRevealed: meta.hintsRevealed,
            solutionViewed: meta.solutionViewed,
            tagsRevealed: meta.tagsRevealed,
            history: nextHistory,
          },
        },
      };
    });

    showToast(
      bossClearedNow
        ? 'Boss Fight cleared · Next level unlocked'
        : sm2.replacedToday
          ? `Updated today · Next review in ${sm2.intervalDays}d`
          : `Saved · Next review in ${sm2.intervalDays}d`
    );
  };

  const handleClearRating = (problemId: string) => {
    setState((prev) => {
      const nextProblems = { ...prev.problems };
      delete nextProblems[problemId];
      return {
        ...prev,
        updatedAt: new Date().toISOString(),
        problems: nextProblems,
      };
    });
    showToast('Rating cleared');
  };

  const handleChangePathMode = (pathMode: PathMode) => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      preferences: { ...prev.preferences, pathMode },
    }));
  };

  const handleToggleTheme = () => {
    setState((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        theme: prev.preferences.theme === 'dark' ? 'light' : 'dark',
        themeExplicit: true,
      },
    }));
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <TopNav
        activeScreen={activeScreen}
        onSelectScreen={setActiveScreen}
        pathMode={state.preferences.pathMode}
        onChangePathMode={handleChangePathMode}
        theme={state.preferences.theme}
        onToggleTheme={handleToggleTheme}
        dueCount={dueCount}
      />

      <main className="mx-auto w-full max-w-5xl px-4 pb-24 pt-7 sm:px-6 md:pb-16 md:pt-9">
        {activeScreen === 'quest' && (
          <TodaysQuest
            progressMap={state.problems}
            pathMode={state.preferences.pathMode}
            mentorOverride={state.preferences.mentorOverride}
            dailyGoal={state.preferences.dailyGoal}
            onChangeDailyGoal={(dailyGoal) =>
              setState((prev) => ({
                ...prev,
                preferences: { ...prev.preferences, dailyGoal },
              }))
            }
            todayKey={todayKey}
            onOpenProblem={handleOpenProblem}
            onOpenLevelGuide={handleOpenLevelGuide}
            onOpenSkillTree={() => setActiveScreen('tree')}
          />
        )}

        {activeScreen === 'tree' && (
          <SkillTree
            progressMap={state.problems}
            pathMode={state.preferences.pathMode}
            mentorOverride={state.preferences.mentorOverride}
            bonusVaultExpanded={state.preferences.bonusVaultExpanded}
            onToggleBonusVault={() =>
              setState((prev) => ({
                ...prev,
                preferences: {
                  ...prev.preferences,
                  bonusVaultExpanded: !prev.preferences.bonusVaultExpanded,
                },
              }))
            }
            onToggleMentorOverride={() =>
              setState((prev) => ({
                ...prev,
                preferences: {
                  ...prev.preferences,
                  mentorOverride: !prev.preferences.mentorOverride,
                  gatesExplicit: true,
                },
              }))
            }
            onOpenLevel={handleOpenLevelGuide}
            onOpenProblem={handleOpenProblem}
          />
        )}

        {activeScreen === 'guide' && (
          <LevelGuide
            activeLevelSlug={state.preferences.activeLevelSlug}
            onSelectLevel={(slug) =>
              setState((prev) => ({
                ...prev,
                preferences: { ...prev.preferences, activeLevelSlug: slug },
              }))
            }
            progressMap={state.problems}
            pathMode={state.preferences.pathMode}
            mentorOverride={state.preferences.mentorOverride}
            onOpenProblem={handleOpenProblem}
          />
        )}

        {activeScreen === 'progress' && (
          <ProgressBackup
            state={state}
            todayKey={todayKey}
            onImportState={(next) => setState(next)}
            onResetState={() => setState(createDefaultState())}
            onOpenProblem={handleOpenProblem}
          />
        )}
      </main>

      <ProblemFocusDrawer
        problem={focusedProblem}
        progress={focusedProblem ? state.problems[focusedProblem.id] : undefined}
        todayKey={todayKey}
        selectedLanguage={state.preferences.selectedLanguage}
        onChangeLanguage={(langId) =>
          setState((prev) => ({
            ...prev,
            preferences: { ...prev.preferences, selectedLanguage: langId },
          }))
        }
        onClose={() => setFocusedProblemId(null)}
        onRate={handleRateProblem}
        onClearRating={handleClearRating}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed left-1/2 top-4 z-[60] max-w-[92vw] -translate-x-1/2 rounded-lg border border-brand-line bg-brand px-4 py-2 text-center text-xs font-semibold text-white shadow-lg dark:text-black"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
