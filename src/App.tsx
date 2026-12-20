import { useEffect, useMemo, useState } from 'react';
import { ProblemFocusDrawer } from './components/ProblemFocusDrawer';
import { Sidebar } from './components/Sidebar';
import { LevelGuide } from './components/screens/LevelGuide';
import { ProgressBackup } from './components/screens/ProgressBackup';
import { SkillTree } from './components/screens/SkillTree';
import { TodaysQuest } from './components/screens/TodaysQuest';
import { allProblems, levelBySlug, problemById } from './lib/content';
import { computeSm2Lite, computeXpGain, isDueForReview, RATING_META, toLocalDateKey } from './lib/sm2';
import { computeStreak, createDefaultState, loadState, saveState } from './lib/storage';
import type { LoadedProblem } from './types/content';
import type { MasteryRating, PathMode, ProgressStateV1, ScreenId } from './types/progress';

export function App() {
  const [state, setState] = useState<ProgressStateV1>(() => loadState());
  const [activeScreen, setActiveScreen] = useState<ScreenId>('quest');
  const [focusedProblemId, setFocusedProblemId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Sync localStorage & HTML dark class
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

  // Quick numeric keyboard shortcuts (1-4 switch screens)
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

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const todayKey = toLocalDateKey();
  const streak = useMemo(() => computeStreak(state.activityByDate, todayKey), [state.activityByDate, todayKey]);
  const dueCount = useMemo(
    () => Object.values(state.problems).filter((p) => isDueForReview(p, todayKey)).length,
    [state.problems, todayKey]
  );

  const pathProblems = useMemo(
    () =>
      allProblems.filter((p) =>
        state.preferences.pathMode === 'core' ? p.path === 'core' : true
      ),
    [state.preferences.pathMode]
  );
  const masteredCount = useMemo(
    () =>
      pathProblems.filter((p) => {
        const pr = state.problems[p.id];
        return pr && RATING_META[pr.rating].grantsMasteryCredit;
      }).length,
    [pathProblems, state.problems]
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

  const handleOpenBossFight = (levelSlug: string) => {
    const level = levelBySlug.get(levelSlug);
    if (!level) return;
    const boss = level.problems.find((p) => p.id === level.bossProblemId);
    if (boss) setFocusedProblemId(boss.id);
  };

  const handleRateProblem = (
    problem: LoadedProblem,
    rating: MasteryRating,
    meta: { hintsRevealed: number; solutionViewed: boolean }
  ) => {
    const now = new Date().toISOString();
    const dayKey = toLocalDateKey();

    setState((prev) => {
      const existing = prev.problems[problem.id];
      const sm2 = computeSm2Lite(existing, rating, dayKey);
      const xpGain = computeXpGain(existing, rating, problem.isBoss);
      const nextProblem = {
        problemId: problem.id,
        rating,
        ease: sm2.ease,
        repetitions: sm2.repetitions,
        intervalDays: sm2.intervalDays,
        dueAt: sm2.dueAt,
        lastRatedAt: now,
        hintsRevealed: meta.hintsRevealed,
        solutionViewed: meta.solutionViewed || Boolean(existing?.solutionViewed),
        history: [
          ...(existing?.history ?? []),
          { at: now, rating, intervalDays: sm2.intervalDays },
        ],
      };

      const bossClearedNow =
        problem.isBoss &&
        RATING_META[rating].clearsBossGate &&
        !(existing && RATING_META[existing.rating].clearsBossGate);

      if (bossClearedNow) {
        showToast(`Boss Fight cleared! +${xpGain} XP · Next level unlocked in Skill Tree.`);
      } else {
        showToast(`${RATING_META[rating].label} · Next review in ${sm2.intervalDays}d (+${xpGain} XP)`);
      }

      return {
        ...prev,
        updatedAt: now,
        xp: prev.xp + xpGain,
        problems: {
          ...prev.problems,
          [problem.id]: nextProblem,
        },
        activityByDate: {
          ...prev.activityByDate,
          [dayKey]: (prev.activityByDate[dayKey] ?? 0) + 1,
        },
      };
    });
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
      },
    }));
  };

  return (
    <div className="min-h-screen bg-canvas text-ink lg:flex">
      <Sidebar
        activeScreen={activeScreen}
        onSelectScreen={setActiveScreen}
        pathMode={state.preferences.pathMode}
        onChangePathMode={handleChangePathMode}
        theme={state.preferences.theme}
        onToggleTheme={handleToggleTheme}
        xp={state.xp}
        streak={streak}
        dueCount={dueCount}
        masteredCount={masteredCount}
        totalOnPath={pathProblems.length}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
        {activeScreen === 'quest' && (
          <TodaysQuest
            progressMap={state.problems}
            pathMode={state.preferences.pathMode}
            mentorOverride={state.preferences.mentorOverride}
            xp={state.xp}
            streak={streak}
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
                },
              }))
            }
            onOpenLevel={handleOpenLevelGuide}
            onOpenBossFight={handleOpenBossFight}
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
            onImportState={(next) => setState(next)}
            onResetState={() => setState(createDefaultState())}
            onOpenProblem={handleOpenProblem}
          />
        )}
      </main>

      <ProblemFocusDrawer
        problem={focusedProblem}
        progress={focusedProblem ? state.problems[focusedProblem.id] : undefined}
        selectedLanguage={state.preferences.selectedLanguage}
        onChangeLanguage={(langId) =>
          setState((prev) => ({
            ...prev,
            preferences: { ...prev.preferences, selectedLanguage: langId },
          }))
        }
        onClose={() => setFocusedProblemId(null)}
        onRate={handleRateProblem}
      />

      {toast && (
        <div className="pointer-events-none fixed left-1/2 top-4 z-[60] max-w-[92vw] -translate-x-1/2 rounded-xl border border-emerald-500/45 bg-surface-elevated px-4 py-2.5 text-center text-xs font-semibold text-emerald-400 shadow-2xl">
          {toast}
        </div>
      )}
    </div>
  );
}
