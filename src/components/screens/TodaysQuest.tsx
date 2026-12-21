import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { buildDailyQuest } from '../../lib/quest';
import { daysBetween, RATING_META } from '../../lib/sm2';
import { getDifficultyTextClass } from '../../lib/styles';
import type { LoadedProblem } from '../../types/content';
import type { PathMode, ProblemProgress } from '../../types/progress';
import { PythonCode } from '../PythonCode';

interface TodaysQuestProps {
  progressMap: Record<string, ProblemProgress>;
  pathMode: PathMode;
  mentorOverride: boolean;
  dailyGoal: 1 | 2 | 3;
  onChangeDailyGoal: (goal: 1 | 2 | 3) => void;
  todayKey: string;
  onOpenProblem: (problem: LoadedProblem) => void;
  onOpenLevelGuide: (levelSlug: string) => void;
  onOpenSkillTree: () => void;
}

export function TodaysQuest({
  progressMap,
  pathMode,
  mentorOverride,
  dailyGoal,
  onChangeDailyGoal,
  todayKey,
  onOpenProblem,
  onOpenSkillTree,
}: TodaysQuestProps) {
  const [showGotcha, setShowGotcha] = useState(false);
  const quest = buildDailyQuest(progressMap, pathMode, mentorOverride, todayKey, dailyGoal);

  return (
    <div className="animate-fade-up mx-auto max-w-2xl space-y-8">
      <header className="flex items-baseline justify-between gap-4 border-b border-line pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Today</h1>
          <p className="mt-0.5 text-sm text-ink-muted">{todayKey}</p>
        </div>

        <div className="flex items-center gap-2 text-xs text-ink-muted">
          <span>Show</span>
          {([1, 2, 3] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => onChangeDailyGoal(g)}
              className={`h-7 w-7 rounded-md font-mono transition ${
                dailyGoal === g
                  ? 'bg-brand font-semibold text-white dark:text-black'
                  : 'hover:bg-surface-muted hover:text-ink'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </header>

      {/* Due reviews (hidden when empty) */}
      {quest.dueReviews.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-400">
            Due for review ({quest.dueReviews.length})
          </h2>
          <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {quest.dueReviews.map((prob) => {
              const prog = progressMap[prob.id]!;
              const overdueDays = daysBetween(prog.dueAt, todayKey);
              return (
                <button
                  key={prob.id}
                  type="button"
                  onClick={() => onOpenProblem(prob)}
                  className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition hover:bg-surface-elevated"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">{prob.title}</p>
                    <p className="text-xs text-ink-subtle">
                      {prob.levelTitle} · {RATING_META[prog.rating].shortLabel}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-rose-600 dark:text-rose-400">
                    {overdueDays > 0 ? `${overdueDays}d late` : 'Due'}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Next up */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            Next up
          </h2>
          <button
            type="button"
            onClick={onOpenSkillTree}
            className="text-xs text-brand hover:underline"
          >
            All problems →
          </button>
        </div>

        {quest.newProblems.length === 0 ? (
          <p className="rounded-xl border border-line px-4 py-5 text-sm text-ink-muted">
            {quest.allPublishedDone
              ? 'All problems in this path have been attempted.'
              : 'Pass the active Boss Fight on the Sheet to unlock the next topic.'}
          </p>
        ) : (
          <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {quest.newProblems.map((prob) => (
              <button
                key={prob.id}
                type="button"
                onClick={() => onOpenProblem(prob)}
                className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition hover:bg-surface-elevated"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-ink">
                    {prob.title}
                    {prob.isBoss && (
                      <span className="ml-2 text-xs font-normal text-amber-700 dark:text-amber-400">
                        Boss
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-subtle">
                    {prob.levelTitle} · {prob.platform}
                  </p>
                </div>
                <span
                  className={`shrink-0 text-xs font-medium ${getDifficultyTextClass(prob.difficulty)}`}
                >
                  {prob.difficulty === 'Warmup' ? 'Easy' : prob.difficulty}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Single collapsible Python tip */}
      <div className="border-t border-line pt-4">
        <button
          type="button"
          onClick={() => setShowGotcha((v) => !v)}
          aria-expanded={showGotcha}
          className="flex w-full items-center justify-between text-left text-xs text-ink-muted hover:text-ink"
        >
          <span>
            Python tip: <strong className="font-medium text-ink">{quest.dailyGotcha.title}</strong>
          </span>
          {showGotcha ? (
            <ChevronDown className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          )}
        </button>
        {showGotcha && (
          <div className="mt-3 space-y-2">
            <p className="text-xs leading-relaxed text-ink-muted">{quest.dailyGotcha.summary}</p>
            <pre className="code-block overflow-x-auto rounded-lg border border-line p-3 text-xs leading-relaxed">
              <PythonCode code={quest.dailyGotcha.fix} />
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
