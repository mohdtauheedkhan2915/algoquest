import { useState } from 'react';
import { ExternalLink, Lock } from 'lucide-react';
import { canonicalPythonGotchas, levelBySlug, publishedLevels, stubBySlug } from '../../lib/content';
import { getLevelStatus } from '../../lib/dag';
import { RATING_META } from '../../lib/sm2';
import { getDifficultyBadgeClass, getPlatformDotClass, getPlatformTextClass } from '../../lib/styles';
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
  const isLocked = status.status === 'locked';

  const visibleProblems = level.problems.filter((p) =>
    pathMode === 'core' ? p.path === 'core' || p.isBoss : true
  );
  const allBosses = level.problems.filter((p) => p.isBoss);
  const isMultiBossLevel = allBosses.length > 1;
  const tableProblems = isMultiBossLevel
    ? visibleProblems
    : visibleProblems.filter((p) => !p.isBoss);
  const bossProblem = isMultiBossLevel ? undefined : level.problems.find((p) => p.isBoss);

  return (
    <div className="animate-fade-up mx-auto max-w-4xl space-y-7">
      {/* Level switcher */}
      <div className="flex flex-wrap gap-2 border-b border-line pb-4">
        {publishedLevels.map((lvl) => {
          const st = getLevelStatus(lvl.slug, progressMap, mentorOverride);
          const isActive = lvl.slug === level.slug;
          return (
            <button
              key={lvl.slug}
              type="button"
              onClick={() => onSelectLevel(lvl.slug)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                isActive
                  ? 'border-brand bg-brand text-white dark:text-black'
                  : 'border-line bg-surface-elevated text-ink-muted hover:border-line-strong hover:text-ink'
              }`}
            >
              {st.status === 'locked' && <Lock className="h-3 w-3 opacity-75" />}
              {lvl.title}
            </button>
          );
        })}
      </div>

      {/* Header + sub-tab */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <p className="font-mono text-xs text-brand">
            ~{level.estimatedHours}h · {level.problems.filter((p) => p.path === 'core').length} Core / {level.problems.length} Full
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-ink">{level.title}</h1>
          <p className="text-sm text-ink-muted">{level.subtitle}</p>
        </div>

        <div className="inline-flex shrink-0 self-start rounded-lg border border-line bg-surface-elevated p-0.5 text-xs sm:self-auto">
          <button
            type="button"
            onClick={() => setSubTab('guide')}
            className={`rounded-md px-3 py-1 font-medium transition ${
              subTab === 'guide'
                ? 'bg-brand text-white dark:text-black'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Guide
          </button>
          <button
            type="button"
            onClick={() => setSubTab('gotchas')}
            className={`rounded-md px-3 py-1 font-medium transition ${
              subTab === 'gotchas'
                ? 'bg-rose-600 text-white dark:bg-rose-500'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Gotchas ({canonicalPythonGotchas.length})
          </button>
        </div>
      </header>

      {isLocked && (
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-900 dark:bg-amber-950/35 dark:text-amber-200">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <p>
            Locked behind Boss Fight in{' '}
            <strong>
              {status.blockingPublishedPrereqs
                .map((slug) => stubBySlug.get(slug)?.title ?? slug)
                .join(', ')}
            </strong>
            . You can preview the guide below, or click <strong>Unlock all topics</strong> in
            Skill Tree to enable problem focus & ratings.
          </p>
        </div>
      )}

      {subTab === 'guide' ? (
        <article className="space-y-6 rounded-xl border border-line bg-surface p-6 sm:p-8">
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
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          {isMultiBossLevel
            ? `Untagged Boss Fights (${tableProblems.length} · ${level.bossTimeLimitMinutes} min each)`
            : `Problems (${tableProblems.length} + 1 Boss Fight)`}
        </h2>

        {/* Mobile stacked rows */}
        <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface sm:hidden">
          {tableProblems.map((prob) => {
            const prog = progressMap[prob.id];
            const meta = prog ? RATING_META[prog.rating] : null;
            const maskBoss =
              prob.isBoss && !(prog && RATING_META[prog.rating].grantsMasteryCredit);
            return (
              <div
                key={prob.id}
                className={`space-y-2 p-4 ${
                  prob.isBoss ? 'border-l-4 border-l-amber-500 bg-amber-50/25 dark:bg-amber-950/10' : ''
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  {meta ? (
                    <span
                      className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
                    >
                      {meta.shortLabel}
                    </span>
                  ) : (
                    <span className="font-mono text-[11px] text-ink-subtle">
                      {String(prob.order).padStart(2, '0')}
                    </span>
                  )}
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${getDifficultyBadgeClass(prob.difficulty)}`}
                  >
                    {prob.difficulty}
                  </span>
                  {pathMode === 'full' && prob.path === 'full' && (
                    <span className="rounded border border-line px-1.5 py-0.5 text-[10px] text-ink-subtle">
                      Extra
                    </span>
                  )}
                  {prob.isBoss && (
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                      Boss
                    </span>
                  )}
                </div>
                <p className="text-sm font-medium text-ink">{prob.title}</p>
                <p className="text-xs text-ink-subtle">
                  {maskBoss
                    ? 'Tags hidden until solved — mixed 45-min interview practice.'
                    : prob.whyThisProblem}
                </p>
                <div className="flex items-center justify-between pt-1">
                  <a
                    href={prob.url}
                    target="_blank"
                    rel="noreferrer"
                    className={`inline-flex items-center gap-1 text-xs font-medium ${getPlatformTextClass(prob.platform)}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${getPlatformDotClass(prob.platform)}`} />
                    {prob.platform} <ExternalLink className="h-3 w-3" />
                  </a>
                  <button
                    type="button"
                    disabled={isLocked}
                    onClick={() => onOpenProblem(prob)}
                    className="rounded-md bg-brand px-3 py-1 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40 dark:text-black"
                  >
                    {isLocked ? 'Locked' : prob.isBoss ? 'Start' : 'Focus'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop sheet table */}
        <div className="hidden overflow-x-auto rounded-xl border border-line bg-surface sm:block">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line bg-surface-elevated text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
              <tr>
                <th className="w-24 px-5 py-2.5">Status</th>
                <th className="px-3 py-2.5">Problem</th>
                <th className="w-24 px-3 py-2.5">Difficulty</th>
                <th className="w-28 px-3 py-2.5">Platform</th>
                <th className="w-24 px-5 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {tableProblems.map((prob) => {
                const prog = progressMap[prob.id];
                const meta = prog ? RATING_META[prog.rating] : null;
                const maskBoss =
                  prob.isBoss && !(prog && RATING_META[prog.rating].grantsMasteryCredit);
                return (
                  <tr
                    key={prob.id}
                    className={`transition hover:bg-surface-elevated ${
                      prob.isBoss ? 'border-l-4 border-l-amber-500 bg-amber-50/25 dark:bg-amber-950/10' : ''
                    }`}
                  >
                    <td className="px-5 py-3">
                      {meta ? (
                        <span
                          className={`inline-flex rounded border px-2 py-0.5 text-[10px] font-semibold ${meta.badgeClass}`}
                        >
                          {meta.shortLabel}
                        </span>
                      ) : (
                        <span className="font-mono text-ink-subtle">
                          {String(prob.order).padStart(2, '0')}
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={() => onOpenProblem(prob)}
                        className="text-left font-medium text-ink hover:text-brand disabled:cursor-not-allowed disabled:opacity-55"
                      >
                        {prob.title}
                        {pathMode === 'full' && prob.path === 'full' && (
                          <span className="ml-2 rounded border border-line px-1.5 py-0.5 text-[10px] font-normal text-ink-subtle">
                            Extra
                          </span>
                        )}
                        {prob.isBoss && (
                          <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                            Boss · Untagged
                          </span>
                        )}
                      </button>
                      <p className="mt-0.5 text-[11px] text-ink-subtle">
                        {maskBoss
                          ? 'Tags hidden until solved — mixed 45-min interview practice.'
                          : prob.whyThisProblem}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-flex rounded-md border px-2 py-0.5 text-[11px] font-medium ${getDifficultyBadgeClass(prob.difficulty)}`}
                      >
                        {prob.difficulty}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <a
                        href={prob.url}
                        target="_blank"
                        rel="noreferrer"
                        className={`inline-flex items-center gap-1.5 font-medium hover:underline ${getPlatformTextClass(prob.platform)}`}
                      >
                        <span className={`h-2 w-2 rounded-full ${getPlatformDotClass(prob.platform)}`} />
                        {prob.platform}
                        <ExternalLink className="h-3 w-3 opacity-70" />
                      </a>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={() => onOpenProblem(prob)}
                        className="rounded-md bg-brand px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-40 dark:text-black"
                      >
                        {isLocked ? 'Locked' : prob.isBoss ? 'Start' : 'Focus'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {bossProblem && (() => {
          const bossProg = progressMap[bossProblem.id];
          const cleared = bossProg ? RATING_META[bossProg.rating].clearsBossGate : false;
          return (
            <div
              className={`flex flex-col justify-between gap-4 rounded-xl border border-l-4 p-5 sm:flex-row sm:items-center ${
                cleared
                  ? 'border-teal-200 border-l-teal-600 bg-teal-50/50 dark:border-teal-900 dark:bg-teal-950/25'
                  : 'border-amber-200 border-l-amber-500 bg-amber-50/50 dark:border-amber-900 dark:bg-amber-950/25'
              }`}
            >
              <div className="space-y-1">
                <p
                  className={`text-xs font-semibold ${
                    cleared
                      ? 'text-teal-700 dark:text-teal-300'
                      : 'text-amber-800 dark:text-amber-300'
                  }`}
                >
                  {cleared
                    ? 'Boss Fight cleared'
                    : `Untagged Boss Fight · ${level.bossTimeLimitMinutes} min`}
                </p>
                <h3 className="text-sm font-semibold text-ink">{bossProblem.title}</h3>
                <p className="text-xs text-ink-muted">
                  {cleared
                    ? bossProblem.whyThisProblem
                    : 'Tags stay hidden until solved. Rate Solved Alone or w/ Hint to unlock the next level.'}
                </p>
              </div>
              <button
                type="button"
                disabled={isLocked}
                onClick={() => onOpenProblem(bossProblem)}
                className={`shrink-0 rounded-lg px-4 py-2 text-xs font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-40 dark:text-black ${
                  cleared
                    ? 'bg-teal-600 hover:bg-teal-700 dark:bg-teal-400'
                    : 'bg-brand hover:bg-brand-hover'
                }`}
              >
                {isLocked ? 'Locked' : cleared ? 'Review' : 'Start Boss Fight'}
              </button>
            </div>
          );
        })()}
      </section>
    </div>
  );
}
