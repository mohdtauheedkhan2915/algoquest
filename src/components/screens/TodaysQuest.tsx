import { useState } from 'react';
import { Check, ChevronDown, ChevronRight } from 'lucide-react';
import type { DailyQuest } from '../../lib/quest';
import {
  CONCEPT_RATING_META,
  CONCEPT_RATING_ORDER,
  daysBetween,
  formatScheduleDayLabel,
  previewConceptIntervals,
  RATING_META,
} from '../../lib/sm2';
import { getDifficultyTextClass, getRatingDotClass } from '../../lib/styles';
import type { LoadedProblem } from '../../types/content';
import type {
  ConceptProgress,
  ConceptRating,
  DailyGoal,
  ProblemProgress,
} from '../../types/progress';
import { PythonCode } from '../PythonCode';

interface TodaysQuestProps {
  quest: DailyQuest;
  progressMap: Record<string, ProblemProgress>;
  conceptProgressMap: Record<string, ConceptProgress>;
  dailyGoal: DailyGoal;
  onChangeDailyGoal: (goal: DailyGoal) => void;
  todayKey: string;
  onOpenProblem: (problem: LoadedProblem) => void;
  onOpenLevelGuide: (levelSlug: string) => void;
  onRateConcept: (levelSlug: string, rating: ConceptRating) => void;
  onOpenSkillTree: () => void;
}

const DAILY_GOAL_OPTIONS: DailyGoal[] = [1, 2, 3, 4, 5];

export function TodaysQuest({
  quest,
  progressMap,
  conceptProgressMap,
  dailyGoal,
  onChangeDailyGoal,
  todayKey,
  onOpenProblem,
  onOpenLevelGuide,
  onRateConcept,
  onOpenSkillTree,
}: TodaysQuestProps) {
  const [revealedConcepts, setRevealedConcepts] = useState<Set<string>>(() => new Set());
  const [showCompleted, setShowCompleted] = useState(false);
  const [expandedDay, setExpandedDay] = useState<string | null>(null);
  const [showGotcha, setShowGotcha] = useState(false);

  const toggleConceptReveal = (slug: string) => {
    setRevealedConcepts((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  const completedProblemsToday = [...quest.completedReviewsToday, ...quest.completedNewToday];
  const completedCount = completedProblemsToday.length;
  const totalToday = completedCount + quest.remainingProblemCount;
  const progressPct = totalToday > 0 ? Math.round((completedCount / totalToday) * 100) : 0;

  return (
    <div className="animate-fade-up mx-auto max-w-2xl space-y-8">
      <header className="space-y-4 border-b border-line pb-4">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink">Today&apos;s Schedule</h1>
            <p className="mt-0.5 text-sm text-ink-muted">
              {todayKey} ·{' '}
              {quest.remainingProblemCount > 0 ? (
                <span>
                  <span className="font-mono font-semibold text-ink">
                    {quest.remainingProblemCount}
                  </span>{' '}
                  problem{quest.remainingProblemCount === 1 ? '' : 's'} to solve
                  {completedCount > 0 ? ` · ${completedCount} done` : ''}
                </span>
              ) : (
                <span className="font-medium text-teal-ink">
                  {quest.dueConcepts.length > 0
                    ? 'Problems done · concept review left'
                    : 'All caught up for today'}
                </span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-ink-muted">
            <span className="mr-1">New / day</span>
            {DAILY_GOAL_OPTIONS.map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={dailyGoal === g}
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
        </div>

        {totalToday > 0 && (
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                progressPct === 100 ? 'bg-teal-600 dark:bg-teal-400' : 'bg-brand'
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        )}
      </header>

      {/* Due problem reviews (SM-2 spaced repetition) */}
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

      {/* New problems scheduled for today */}
      <section className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            New problems ({quest.newProblems.length})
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
          <p className="rounded-xl border border-line px-4 py-4 text-sm text-ink-muted">
            {quest.allPublishedDone
              ? 'All problems in this path have been attempted.'
              : quest.completedNewToday.length >= dailyGoal
                ? `Daily goal of ${dailyGoal} new problem${dailyGoal === 1 ? '' : 's'} reached. Increase "New / day" above or open the Sheet to do extra.`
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
                    {prob.levelTitle} · {prob.platform === 'GeeksforGeeks' ? 'GFG' : 'LeetCode'}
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

      {/* Concept spaced repetition */}
      <section className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
          Concept review ({quest.dueConcepts.length})
        </h2>

        {quest.dueConcepts.length === 0 ? (
          <p className="rounded-xl border border-line px-4 py-3.5 text-xs text-ink-muted">
            No concepts due today. Next concept appears as you practice new topics or when a review comes due.
          </p>
        ) : (
          <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {quest.dueConcepts.map((lvl) => {
              const cProg = conceptProgressMap[lvl.slug];
              const isRevealed = revealedConcepts.has(lvl.slug);
              const overdueDays = cProg ? daysBetween(cProg.dueAt, todayKey) : 0;
              const intervals = previewConceptIntervals(cProg, todayKey);
              return (
                <div key={lvl.slug} className="px-4 py-3.5">
                  <button
                    type="button"
                    aria-expanded={isRevealed}
                    onClick={() => toggleConceptReveal(lvl.slug)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-ink">
                        {lvl.dailyConcept.title}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-subtle">
                        {lvl.title} · Try recalling before revealing
                      </p>
                    </div>
                    <span
                      className={`shrink-0 font-mono text-xs ${
                        cProg
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-brand'
                      }`}
                    >
                      {cProg ? (overdueDays > 0 ? `${overdueDays}d late` : 'Due') : 'New'}
                    </span>
                  </button>

                  {isRevealed && (
                    <div className="mt-3 space-y-3 border-t border-line pt-3">
                      <p className="text-xs leading-relaxed text-ink-muted">
                        {lvl.dailyConcept.summary}
                      </p>
                      <pre className="code-block overflow-x-auto rounded-lg border border-line p-3 text-xs leading-relaxed">
                        <PythonCode code={lvl.dailyConcept.snippet} />
                      </pre>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {CONCEPT_RATING_ORDER.map((ratingId) => {
                            const meta = CONCEPT_RATING_META[ratingId];
                            return (
                              <button
                                key={ratingId}
                                type="button"
                                onClick={() => {
                                  onRateConcept(lvl.slug, ratingId);
                                  setRevealedConcepts((prev) => {
                                    const next = new Set(prev);
                                    next.delete(lvl.slug);
                                    return next;
                                  });
                                }}
                                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${meta.toneClass}`}
                              >
                                <span>{meta.label}</span>
                                <span className="font-mono text-[11px] opacity-80">
                                  {intervals[ratingId]}d
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenLevelGuide(lvl.slug)}
                          className="text-xs text-brand hover:underline"
                        >
                          Open guide →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Completed today (collapsible) */}
      {(completedProblemsToday.length > 0 || quest.completedConceptsToday.length > 0) && (
        <section className="space-y-2">
          <button
            type="button"
            aria-expanded={showCompleted}
            onClick={() => setShowCompleted((v) => !v)}
            className="flex w-full items-center justify-between text-left text-xs font-semibold uppercase tracking-wider text-teal-ink"
          >
            <span>
              Completed today ({completedProblemsToday.length} problem
              {completedProblemsToday.length === 1 ? '' : 's'}
              {quest.completedConceptsToday.length > 0
                ? ` · ${quest.completedConceptsToday.length} concept${quest.completedConceptsToday.length === 1 ? '' : 's'}`
                : ''}
              )
            </span>
            {showCompleted ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
          </button>

          {showCompleted && (
            <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
              {completedProblemsToday.map((prob) => {
                const prog = progressMap[prob.id]!;
                return (
                  <button
                    key={prob.id}
                    type="button"
                    onClick={() => onOpenProblem(prob)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition hover:bg-surface-elevated"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      {prog.rating === 'solved_alone' ? (
                        <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-teal-600 text-white dark:bg-teal-400 dark:text-black">
                          <Check className="h-2.5 w-2.5 stroke-[3]" />
                        </span>
                      ) : (
                        <span
                          className={`h-2.5 w-2.5 shrink-0 rounded-full ${getRatingDotClass(prog.rating)}`}
                        />
                      )}
                      <span className="truncate text-ink-muted line-through">{prob.title}</span>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-ink-subtle">
                      next {prog.intervalDays}d
                    </span>
                  </button>
                );
              })}
              {quest.completedConceptsToday.map((lvl) => {
                const cProg = conceptProgressMap[lvl.slug]!;
                return (
                  <button
                    key={`concept-${lvl.slug}`}
                    type="button"
                    onClick={() => onOpenLevelGuide(lvl.slug)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm transition hover:bg-surface-elevated"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-teal-600/20 text-teal-ink">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                      <span className="truncate text-ink-muted line-through">
                        {lvl.dailyConcept.title}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-ink-subtle">
                      concept · {cProg.intervalDays}d
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* 7-day upcoming schedule */}
      <section className="space-y-2 border-t border-line pt-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
          Upcoming 7 days
        </h2>
        <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {quest.forecast.map((day, idx) => {
            const label = formatScheduleDayLabel(day.dateKey, todayKey);
            const hasScheduled = day.dueProblems.length > 0 || day.dueConcepts.length > 0;
            const isOpen = expandedDay === day.dateKey;
            const parts: string[] = [];
            if (day.dueProblems.length > 0) {
              parts.push(
                `${day.dueProblems.length} review${day.dueProblems.length === 1 ? '' : 's'}`
              );
            }
            if (day.dueConcepts.length > 0) {
              parts.push(
                `${day.dueConcepts.length} concept${day.dueConcepts.length === 1 ? '' : 's'}`
              );
            }
            if (day.newProblemsTarget > 0) {
              parts.push(`${day.newProblemsTarget} new`);
            }
            const summary = parts.length > 0 ? parts.join(' · ') : 'Done';
            return (
              <div key={day.dateKey}>
                <button
                  type="button"
                  disabled={!hasScheduled}
                  aria-expanded={hasScheduled ? isOpen : undefined}
                  onClick={() => hasScheduled && setExpandedDay(isOpen ? null : day.dateKey)}
                  className="flex w-full items-center justify-between gap-4 px-4 py-2.5 text-left text-xs transition hover:bg-surface-elevated disabled:cursor-default disabled:hover:bg-transparent"
                >
                  <span
                    className={
                      idx === 0 ? 'font-semibold text-ink' : 'font-medium text-ink-muted'
                    }
                  >
                    {label}
                    <span className="ml-2 font-mono font-normal text-ink-subtle">
                      {day.dateKey.slice(5)}
                    </span>
                  </span>
                  <span
                    className={`font-mono ${
                      day.dueProblems.length > 0
                        ? 'text-rose-600 dark:text-rose-400'
                        : day.newProblemsTarget > 0 || day.dueConcepts.length > 0
                          ? 'text-ink-muted'
                          : 'text-teal-ink'
                    }`}
                  >
                    {summary}
                  </span>
                </button>
                {isOpen && hasScheduled && (
                  <div className="space-y-1 border-t border-line bg-surface-elevated/50 px-4 py-2.5 text-xs text-ink-muted">
                    {day.dueProblems.map((prob) => (
                      <button
                        key={prob.id}
                        type="button"
                        onClick={() => onOpenProblem(prob)}
                        className="block w-full truncate text-left hover:text-brand"
                      >
                        · {prob.title}
                      </button>
                    ))}
                    {day.dueConcepts.map((lvl) => (
                      <button
                        key={`c-${lvl.slug}`}
                        type="button"
                        onClick={() => onOpenLevelGuide(lvl.slug)}
                        className="block w-full truncate text-left text-ink-subtle hover:text-brand"
                      >
                        · Concept: {lvl.dailyConcept.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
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
