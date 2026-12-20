import { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronRight } from 'lucide-react';
import { canonicalPythonGotchas } from '../../lib/content';
import { buildDailyQuest } from '../../lib/quest';
import { daysBetween, RATING_META, toLocalDateKey } from '../../lib/sm2';
import type { LoadedProblem } from '../../types/content';
import type { PathMode, ProblemProgress } from '../../types/progress';

interface TodaysQuestProps {
  progressMap: Record<string, ProblemProgress>;
  pathMode: PathMode;
  mentorOverride: boolean;
  onOpenProblem: (problem: LoadedProblem) => void;
  onOpenLevelGuide: (levelSlug: string) => void;
  onOpenSkillTree: () => void;
}

export function TodaysQuest({
  progressMap,
  pathMode,
  mentorOverride,
  onOpenProblem,
  onOpenLevelGuide,
  onOpenSkillTree,
}: TodaysQuestProps) {
  const [showGotcha, setShowGotcha] = useState(false);
  const todayKey = toLocalDateKey();
  const quest = buildDailyQuest(progressMap, pathMode, mentorOverride, todayKey);

  return (
    <div className="animate-fade-up mx-auto max-w-3xl space-y-10">
      {/* Header */}
      <header className="space-y-1.5 border-b border-line pb-6">
        <p className="font-mono text-xs text-ink-subtle">{todayKey}</p>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Today's Quest
        </h1>
        <p className="text-sm text-ink-muted">
          {pathMode === 'core' ? 'Core path (~82)' : 'Full path (140)'} · Free external problems only.
        </p>
      </header>

      {/* New Problems */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-medium uppercase tracking-wider text-ink-subtle">
            New today
          </h2>
          <button
            type="button"
            onClick={onOpenSkillTree}
            className="text-xs text-ink-muted transition hover:text-ink"
          >
            View Skill Tree →
          </button>
        </div>

        {quest.newProblems.length === 0 ? (
          <div className="rounded-xl border border-line bg-surface-elevated px-5 py-4 text-sm text-ink-muted">
            {quest.allPublishedDone
              ? 'All currently published vertical-slice problems have been attempted.'
              : 'Pass the active end-of-level Boss Fight in Skill Tree to unlock the next level.'}
          </div>
        ) : (
          <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {quest.newProblems.map((prob) => (
              <button
                key={prob.id}
                type="button"
                onClick={() => onOpenProblem(prob)}
                className="group flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition hover:bg-surface-elevated"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-ink-subtle">
                    <span>{prob.isBoss ? 'Untagged Boss Fight' : prob.levelTitle}</span>
                    <span>·</span>
                    <span>{prob.platform}</span>
                    <span>·</span>
                    <span>{prob.difficulty}</span>
                  </div>
                  <p className="text-base font-medium text-ink">{prob.title}</p>
                  <p className="text-xs leading-relaxed text-ink-muted">
                    {prob.isBoss
                      ? 'Pattern tags stay hidden until attempted.'
                      : prob.whyThisProblem}
                  </p>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-ink-subtle transition group-hover:translate-x-0.5 group-hover:text-ink" />
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Due Reviews */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-medium uppercase tracking-wider text-ink-subtle">
            Due reviews ({quest.dueReviews.length})
          </h2>
          <span className="font-mono text-[11px] text-ink-subtle">SM-2 lite</span>
        </div>

        {quest.dueReviews.length === 0 ? (
          <p className="rounded-xl border border-line px-5 py-4 text-sm text-ink-muted">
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
                  <div className="min-w-0 space-y-0.5">
                    <p className="truncate text-sm font-medium text-ink">{prob.title}</p>
                    <p className="text-xs text-ink-subtle">
                      {prob.levelTitle} · {RATING_META[prog.rating].label}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-ink-subtle">
                    {overdueDays > 0 ? `${overdueDays}d late` : 'Today'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Optional Concept & Gotcha (quiet, out of the way) */}
      <section className="grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
        {quest.conceptLevel && (
          <div className="space-y-2 rounded-xl border border-line bg-surface-elevated p-4">
            <p className="text-xs text-ink-subtle">Optional concept</p>
            <p className="text-sm font-medium text-ink">{quest.conceptLevel.dailyConcept.title}</p>
            <p className="text-xs leading-relaxed text-ink-muted">
              {quest.conceptLevel.dailyConcept.summary}
            </p>
            <button
              type="button"
              onClick={() => onOpenLevelGuide(quest.conceptLevel!.slug)}
              className="pt-1 text-xs font-medium text-ink underline underline-offset-4 hover:text-ink-muted"
            >
              Open {quest.conceptLevel.title} guide
            </button>
          </div>
        )}

        <div className="space-y-2 rounded-xl border border-line bg-surface-elevated p-4">
          <button
            type="button"
            onClick={() => setShowGotcha((v) => !v)}
            className="flex w-full items-center justify-between text-left"
          >
            <div>
              <p className="text-xs text-ink-subtle">
                Python gotcha ({canonicalPythonGotchas.length} total)
              </p>
              <p className="mt-0.5 text-sm font-medium text-ink">{quest.dailyGotcha.title}</p>
            </div>
            {showGotcha ? (
              <ChevronDown className="h-4 w-4 shrink-0 text-ink-subtle" />
            ) : (
              <ChevronRight className="h-4 w-4 shrink-0 text-ink-subtle" />
            )}
          </button>
          {showGotcha && (
            <div className="space-y-2 pt-1">
              <p className="text-xs leading-relaxed text-ink-muted">{quest.dailyGotcha.summary}</p>
              <pre className="code-block overflow-x-auto rounded-lg border border-line p-2.5 text-[11px] leading-relaxed">
                <code>{quest.dailyGotcha.fix}</code>
              </pre>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
