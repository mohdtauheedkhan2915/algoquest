import { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronRight } from 'lucide-react';
import { canonicalPythonGotchas } from '../../lib/content';
import { buildDailyQuest } from '../../lib/quest';
import { daysBetween, RATING_META } from '../../lib/sm2';
import { getDifficultyBadgeClass, getPlatformDotClass } from '../../lib/styles';
import type { LoadedProblem } from '../../types/content';
import type { PathMode, ProblemProgress } from '../../types/progress';
import { ProgressStrip } from '../ProgressStrip';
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
  onOpenLevelGuide,
  onOpenSkillTree,
}: TodaysQuestProps) {
  const [showGotcha, setShowGotcha] = useState(false);
  const quest = buildDailyQuest(progressMap, pathMode, mentorOverride, todayKey, dailyGoal);

  return (
    <div className="animate-fade-up mx-auto max-w-4xl space-y-7">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <p className="font-mono text-xs text-ink-subtle">{todayKey}</p>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            Today's Quest
          </h1>
          <p className="text-sm text-ink-muted">
            Free-only curated DSA sheet with Python 3 mental models and spaced repetition.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2 self-start sm:self-auto">
          <span className="text-xs text-ink-subtle">Daily goal</span>
          <div className="inline-flex rounded-lg border border-line bg-surface-elevated p-0.5 text-xs">
            {([1, 2, 3] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => onChangeDailyGoal(g)}
                className={`rounded-md px-2.5 py-1 font-mono font-semibold transition ${
                  dailyGoal === g
                    ? 'bg-brand text-white dark:text-black'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      </header>

      <ProgressStrip progressMap={progressMap} pathMode={pathMode} />

      {/* New Problems */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-brand" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              New today
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenSkillTree}
            className="text-xs font-semibold text-brand hover:underline"
          >
            Open full DSA Sheet →
          </button>
        </div>

        {quest.newProblems.length === 0 ? (
          <div className="rounded-xl border border-teal-200 bg-teal-50/60 px-5 py-4 text-sm text-teal-900 dark:border-teal-900 dark:bg-teal-950/30 dark:text-teal-200">
            {quest.allPublishedDone
              ? 'All problems in this path have been attempted.'
              : 'Pass the active untagged Boss Fight in Skill Tree to unlock the next topic.'}
          </div>
        ) : (
          <div
            className={`grid gap-3 ${
              quest.newProblems.length === 1
                ? 'md:grid-cols-1'
                : quest.newProblems.length >= 3
                  ? 'md:grid-cols-3'
                  : 'md:grid-cols-2'
            }`}
          >
            {quest.newProblems.map((prob) => (
              <button
                key={prob.id}
                type="button"
                onClick={() => onOpenProblem(prob)}
                className={`group flex h-full flex-col justify-between rounded-xl border border-l-4 border-line bg-surface p-5 text-left transition hover:border-brand-line hover:bg-surface-elevated ${
                  prob.isBoss ? 'border-l-amber-500' : 'border-l-brand'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${getDifficultyBadgeClass(prob.difficulty)}`}
                    >
                      {prob.difficulty}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                      <span className={`h-2 w-2 rounded-full ${getPlatformDotClass(prob.platform)}`} />
                      {prob.platform}
                    </span>
                    {prob.isBoss && (
                      <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                        Boss Fight
                      </span>
                    )}
                  </div>

                  <p className="text-base font-semibold text-ink group-hover:text-brand">
                    {prob.title}
                  </p>
                  <p className="text-xs leading-relaxed text-ink-muted">
                    {prob.isBoss
                      ? 'Pattern tags stay hidden until solved.'
                      : prob.whyThisProblem}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs">
                  <span className="text-ink-subtle">{prob.levelTitle}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-brand">
                    Solve <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Due Reviews */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Due reviews ({quest.dueReviews.length})
            </h2>
          </div>
          <span className="font-mono text-[11px] text-ink-subtle">SM-2 lite</span>
        </div>

        {quest.dueReviews.length === 0 ? (
          <p className="rounded-xl border border-line bg-surface-elevated px-5 py-4 text-sm text-ink-muted">
            No reviews due today.
          </p>
        ) : (
          <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {quest.dueReviews.map((prob) => {
              const prog = progressMap[prob.id]!;
              const overdueDays = daysBetween(prog.dueAt, todayKey);
              return (
                <button
                  key={prob.id}
                  type="button"
                  onClick={() => onOpenProblem(prob)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition hover:bg-surface-elevated"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-medium text-ink">{prob.title}</p>
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${RATING_META[prog.rating].badgeClass}`}
                      >
                        {RATING_META[prog.rating].shortLabel}
                      </span>
                    </div>
                    <p className="text-xs text-ink-subtle">
                      {prob.levelTitle} · {prob.platform}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md bg-rose-50 px-2 py-0.5 font-mono text-xs font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                    {overdueDays > 0 ? `${overdueDays}d late` : 'Today'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Optional Concept & Gotcha */}
      <section className="grid gap-4 sm:grid-cols-2">
        {quest.conceptLevel && (
          <div className="space-y-2 rounded-xl border border-purple-200 bg-purple-50/40 p-4 dark:border-purple-900/70 dark:bg-purple-950/20">
            <p className="text-xs font-semibold text-purple-700 dark:text-purple-300">
              Optional concept
            </p>
            <p className="text-sm font-semibold text-ink">{quest.conceptLevel.dailyConcept.title}</p>
            <p className="text-xs leading-relaxed text-ink-muted">
              {quest.conceptLevel.dailyConcept.summary}
            </p>
            <button
              type="button"
              onClick={() => onOpenLevelGuide(quest.conceptLevel!.slug)}
              className="pt-1 text-xs font-semibold text-purple-700 hover:underline dark:text-purple-300"
            >
              Open {quest.conceptLevel.title} guide →
            </button>
          </div>
        )}

        <div className="space-y-2 rounded-xl border border-rose-200 bg-rose-50/35 p-4 dark:border-rose-900/70 dark:bg-rose-950/20">
          <button
            type="button"
            onClick={() => setShowGotcha((v) => !v)}
            aria-expanded={showGotcha}
            className="flex w-full items-center justify-between text-left"
          >
            <div>
              <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                Python gotcha ({canonicalPythonGotchas.length} total)
              </p>
              <p className="mt-0.5 text-sm font-semibold text-ink">{quest.dailyGotcha.title}</p>
            </div>
            {showGotcha ? (
              <ChevronDown className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-300" />
            ) : (
              <ChevronRight className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-300" />
            )}
          </button>
          {showGotcha && (
            <div className="space-y-2 pt-1">
              <p className="text-xs leading-relaxed text-ink-muted">{quest.dailyGotcha.summary}</p>
              <pre className="code-block overflow-x-auto rounded-lg border border-line p-2.5 text-[11px] leading-relaxed">
                <PythonCode code={quest.dailyGotcha.fix} />
              </pre>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
