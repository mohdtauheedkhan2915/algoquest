import { useState } from 'react';
import { ArrowLeft, Check, ExternalLink } from 'lucide-react';
import { canonicalPythonGotchas, levelBySlug, publishedLevels, stubBySlug } from '../../lib/content';
import { getLevelStatus } from '../../lib/dag';
import { getDifficultyTextClass, getRatingDotClass } from '../../lib/styles';
import type { LoadedProblem } from '../../types/content';
import type { PathMode, ProblemProgress } from '../../types/progress';
import { MarkdownView } from '../MarkdownView';
import { PythonGotchasCard } from '../PythonGotchasCard';

interface LevelGuideProps {
  activeLevelSlug: string;
  onBack: () => void;
  progressMap: Record<string, ProblemProgress>;
  pathMode: PathMode;
  mentorOverride: boolean;
  onOpenProblem: (problem: LoadedProblem) => void;
}

export function LevelGuide({
  activeLevelSlug,
  onBack,
  progressMap,
  pathMode,
  mentorOverride,
  onOpenProblem,
}: LevelGuideProps) {
  const [subTab, setSubTab] = useState<'guide' | 'gotchas'>('guide');
  const level = levelBySlug.get(activeLevelSlug) ?? publishedLevels[0]!;
  const status = getLevelStatus(level.slug, progressMap, mentorOverride);
  const isLocked = status.status === 'locked';

  const visibleProblems = level.problems.filter((p) =>
    pathMode === 'core' ? p.path === 'core' || p.isBoss : true
  );

  return (
    <div className="animate-fade-up mx-auto max-w-3xl space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Sheet
      </button>

      <header className="space-y-4 border-b border-line pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">{level.title}</h1>
          <p className="mt-1 text-sm text-ink-muted">{level.subtitle}</p>
        </div>

        <div className="flex items-center gap-5 text-sm">
          <button
            type="button"
            onClick={() => setSubTab('guide')}
            className={`border-b-2 pb-1.5 transition ${
              subTab === 'guide'
                ? 'border-brand font-semibold text-ink'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            Mental Model
          </button>
          <button
            type="button"
            onClick={() => setSubTab('gotchas')}
            className={`border-b-2 pb-1.5 transition ${
              subTab === 'gotchas'
                ? 'border-brand font-semibold text-ink'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            Python Gotchas
          </button>
        </div>
      </header>

      {isLocked && (
        <p className="text-xs text-amber-800 dark:text-amber-300">
          Locked behind Boss Fight in{' '}
          {status.blockingPublishedPrereqs
            .map((slug) => stubBySlug.get(slug)?.title ?? slug)
            .join(', ')}
          . Uncheck &ldquo;Lock topics behind Boss Fights&rdquo; in Sheet Filters to unlock.
        </p>
      )}

      {subTab === 'guide' ? (
        <article className="space-y-6">
          <MarkdownView content={level.guideMd} />
        </article>
      ) : (
        <div className="space-y-6">
          <PythonGotchasCard
            gotchas={canonicalPythonGotchas}
            featuredIds={level.featuredGotchaIds}
          />
          <article>
            <MarkdownView content={level.gotchasMd} />
          </article>
        </div>
      )}

      {/* Calm problem list matching the Sheet */}
      <section className="space-y-2 border-t border-line pt-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
          Problems ({visibleProblems.length})
        </h2>
        <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {visibleProblems.map((prob) => {
            const prog = progressMap[prob.id];
            const isSolvedAlone = prog?.rating === 'solved_alone';
            return (
              <div
                key={prob.id}
                className="flex items-center gap-3 px-4 py-2.5 text-sm transition hover:bg-surface-elevated"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                  {prog ? (
                    isSolvedAlone ? (
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-teal-600 text-white dark:bg-teal-400 dark:text-black">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                    ) : (
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${getRatingDotClass(prog.rating)}`}
                      />
                    )
                  ) : (
                    <span className="h-3.5 w-3.5 rounded-full border border-line-strong" />
                  )}
                </span>

                <button
                  type="button"
                  disabled={isLocked}
                  onClick={() => onOpenProblem(prob)}
                  className="min-w-0 flex-1 truncate text-left text-ink hover:text-brand disabled:opacity-50"
                >
                  {prob.title}
                  {prob.isBoss && (
                    <span className="ml-2 text-[11px] text-amber-700 dark:text-amber-400">
                      Boss
                    </span>
                  )}
                </button>

                <span
                  className={`hidden w-16 shrink-0 text-right text-xs font-medium sm:inline ${getDifficultyTextClass(prob.difficulty)}`}
                >
                  {prob.difficulty === 'Warmup' ? 'Easy' : prob.difficulty}
                </span>

                <a
                  href={prob.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-20 shrink-0 items-center justify-end gap-1 text-xs text-ink-muted hover:text-ink"
                >
                  <span className="hidden sm:inline">
                    {prob.platform === 'GeeksforGeeks' ? 'GFG' : 'LeetCode'}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
