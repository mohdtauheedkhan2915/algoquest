import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { canonicalPythonGotchas, levelBySlug, publishedLevels } from '../../lib/content';
import { getLevelStatus } from '../../lib/dag';
import { RATING_META } from '../../lib/sm2';
import type { LoadedProblem } from '../../types/content';
import type { PathMode, ProblemProgress } from '../../types/progress';
import { MarkdownView } from '../MarkdownView';
import { PythonGotchasCard } from '../PythonGotchasCard';

interface LevelGuideProps {
  activeLevelSlug: string;
  onSelectLevel: (slug: string) => void;
  progressMap: Record<string, ProblemProgress>;
  pathMode: PathMode;
  mentorOverride: boolean;
  onOpenProblem: (problem: LoadedProblem) => void;
}

export function LevelGuide({
  activeLevelSlug,
  onSelectLevel,
  progressMap,
  pathMode,
  mentorOverride,
  onOpenProblem,
}: LevelGuideProps) {
  const [subTab, setSubTab] = useState<'guide' | 'gotchas'>('guide');
  const level = levelBySlug.get(activeLevelSlug) ?? publishedLevels[0]!;
  const status = getLevelStatus(level.slug, progressMap, mentorOverride);

  const visibleProblems = level.problems.filter((p) =>
    pathMode === 'core' ? p.path === 'core' || p.isBoss : true
  );
  const regularProblems = visibleProblems.filter((p) => !p.isBoss);
  const bossProblem = level.problems.find((p) => p.isBoss);

  return (
    <div className="animate-fade-up mx-auto max-w-3xl space-y-8">
      {/* Level switcher */}
      <div className="flex flex-wrap gap-2 border-b border-line pb-4">
        {publishedLevels.map((lvl) => {
          const isActive = lvl.slug === level.slug;
          return (
            <button
              key={lvl.slug}
              type="button"
              onClick={() => onSelectLevel(lvl.slug)}
              className={`rounded-lg px-3 py-1.5 text-xs transition ${
                isActive
                  ? 'bg-ink font-medium text-canvas'
                  : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
              }`}
            >
              {lvl.title}
            </button>
          );
        })}
      </div>

      {/* Header + sub-tab */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <p className="font-mono text-xs text-ink-subtle">
            ~{level.estimatedHours}h · {level.problems.filter((p) => p.path === 'core').length} Core / {level.problems.length} Full
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{level.title}</h1>
          <p className="text-sm text-ink-muted">{level.subtitle}</p>
        </div>

        <div className="inline-flex shrink-0 self-start rounded-lg border border-line bg-surface-elevated p-0.5 text-xs sm:self-auto">
          <button
            type="button"
            onClick={() => setSubTab('guide')}
            className={`rounded-md px-3 py-1 font-medium transition ${
              subTab === 'guide' ? 'bg-ink text-canvas' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Guide
          </button>
          <button
            type="button"
            onClick={() => setSubTab('gotchas')}
            className={`rounded-md px-3 py-1 font-medium transition ${
              subTab === 'gotchas' ? 'bg-ink text-canvas' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Gotchas
          </button>
        </div>
      </header>

      {status.status === 'locked' && (
        <p className="rounded-lg border border-line bg-surface-elevated px-4 py-3 text-xs text-ink-muted">
          Locked behind prerequisite Boss Fight ({status.blockingPublishedPrereqs.join(', ')}). Enable{' '}
          <strong className="text-ink">Preview locked levels</strong> in Skill Tree to override.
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
          <article className="rounded-xl border border-line bg-surface p-6">
            <MarkdownView content={level.gotchasMd} />
          </article>
        </div>
      )}

      {/* Problem List */}
      <section className="space-y-3 border-t border-line pt-8">
        <h2 className="text-xs font-medium uppercase tracking-wider text-ink-subtle">
          Problems ({regularProblems.length} + 1 Boss Fight)
        </h2>

        <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {regularProblems.map((prob) => {
            const prog = progressMap[prob.id];
            const ratingMeta = prog ? RATING_META[prog.rating] : null;
            return (
              <div
                key={prob.id}
                className="flex flex-col gap-2 px-5 py-4 transition hover:bg-surface-elevated sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-ink-subtle">
                      {String(prob.order).padStart(2, '0')}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenProblem(prob)}
                      className="text-left text-sm font-medium text-ink hover:underline"
                    >
                      {prob.title}
                    </button>
                    {ratingMeta && (
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${ratingMeta.badgeClass}`}
                      >
                        {ratingMeta.shortLabel}
                      </span>
                    )}
                  </div>
                  <p className="pl-6 text-xs text-ink-muted">{prob.whyThisProblem}</p>
                </div>

                <div className="flex shrink-0 items-center gap-3 pl-6 text-xs text-ink-subtle sm:pl-0">
                  <span>{prob.platform}</span>
                  <a
                    href={prob.url}
                    target="_blank"
                    rel="noreferrer"
                    title="Open problem"
                    className="text-ink-muted hover:text-ink"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => onOpenProblem(prob)}
                    className="font-medium text-ink underline underline-offset-4 hover:text-ink-muted"
                  >
                    Open
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {bossProblem && (() => {
          const bossProg = progressMap[bossProblem.id];
          const cleared = bossProg ? RATING_META[bossProg.rating].clearsBossGate : false;
          return (
            <div className="flex flex-col justify-between gap-4 rounded-xl border border-line-strong bg-surface-elevated p-5 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <p className="text-xs font-medium text-ink-subtle">
                  {cleared ? 'Boss Fight cleared' : `Untagged Boss Fight · ${level.bossTimeLimitMinutes} min`}
                </p>
                <h3 className="text-sm font-semibold text-ink">{bossProblem.title}</h3>
                <p className="text-xs text-ink-muted">
                  {cleared
                    ? bossProblem.whyThisProblem
                    : 'Tags stay hidden until attempted. Rate Solved Alone or w/ Hint to unlock the next level.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenProblem(bossProblem)}
                className="shrink-0 rounded-lg bg-ink px-4 py-2 text-xs font-medium text-canvas transition hover:opacity-85"
              >
                {cleared ? 'Review' : 'Start Boss Fight'}
              </button>
            </div>
          );
        })()}
      </section>
    </div>
  );
}
