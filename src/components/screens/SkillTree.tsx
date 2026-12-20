import { useState } from 'react';
import { ChevronDown, ChevronRight, ExternalLink, Lock } from 'lucide-react';
import { levelBySlug, stages, stubBySlug } from '../../lib/content';
import { getLevelProgressRatio, getLevelStatus } from '../../lib/dag';
import { RATING_META } from '../../lib/sm2';
import { getDifficultyBadgeClass, getPlatformDotClass, getPlatformTextClass } from '../../lib/styles';
import type { LoadedProblem } from '../../types/content';
import type { PathMode, ProblemProgress } from '../../types/progress';
import { ProgressStrip } from '../ProgressStrip';

interface SkillTreeProps {
  progressMap: Record<string, ProblemProgress>;
  pathMode: PathMode;
  mentorOverride: boolean;
  bonusVaultExpanded: boolean;
  onToggleBonusVault: () => void;
  onToggleMentorOverride: () => void;
  onOpenLevel: (slug: string) => void;
  onOpenProblem: (problem: LoadedProblem) => void;
}

export function SkillTree({
  progressMap,
  pathMode,
  mentorOverride,
  bonusVaultExpanded,
  onToggleBonusVault,
  onToggleMentorOverride,
  onOpenLevel,
  onOpenProblem,
}: SkillTreeProps) {
  // Apna College DSA Sheet–style collapsible topic accordions (first live topic expanded)
  const [expandedSlugs, setExpandedSlugs] = useState<Set<string>>(
    () => new Set(['hello-world-logic'])
  );

  const toggleExpanded = (slug: string) => {
    setExpandedSlugs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  return (
    <div className="animate-fade-up mx-auto max-w-5xl space-y-7">
      {/* Header */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            DSA Sheet & Skill Tree
          </h1>
          <p className="text-sm text-ink-muted">
            Topic-wise free problems gated by untagged end-of-level Boss Fights.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleMentorOverride}
          className="self-start rounded-lg border border-line bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:border-line-strong hover:text-ink sm:self-auto"
        >
          {mentorOverride ? 'Re-enable unlock gates' : 'Preview locked levels'}
        </button>
      </header>

      {/* Overall + E/M/H Progress Strip */}
      <ProgressStrip progressMap={progressMap} pathMode={pathMode} />

      {/* Color legend for quick visual scanning */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-teal-600 dark:bg-teal-400" /> Solved Alone
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Solved w/ Hint
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-purple-600 dark:bg-purple-400" /> Read Editorial
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-600 dark:bg-rose-400" /> Revisit Later
        </span>
      </div>

      {/* Stages */}
      <div className="space-y-8">
        {stages.map((stage) => {
          const isVault = stage.isBonusVault;
          const isCollapsed = isVault && !bonusVaultExpanded;

          const stageLabelColor =
            stage.order === 0
              ? 'text-sky-700 dark:text-sky-300 bg-sky-50 border-sky-200 dark:bg-sky-950/40 dark:border-sky-900'
              : stage.order === 1
                ? 'text-brand bg-brand-soft border-brand-line'
                : stage.order === 2
                  ? 'text-amber-700 dark:text-amber-300 bg-amber-50 border-amber-200 dark:bg-amber-950/40 dark:border-amber-900'
                  : 'text-rose-700 dark:text-rose-300 bg-rose-50 border-rose-200 dark:bg-rose-950/40 dark:border-rose-900';

          return (
            <section key={stage.id} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${stageLabelColor}`}
                  >
                    {stage.title}
                  </span>
                  <span className="text-xs text-ink-subtle">
                    {isVault
                      ? 'Beyond standard SWE interview scope'
                      : `${pathMode === 'core' ? `${stage.targetCore} Core` : `${stage.targetProblems} Full`} target`}
                  </span>
                </div>

                {isVault && (
                  <button
                    type="button"
                    onClick={onToggleBonusVault}
                    className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1 text-xs font-medium text-ink-muted hover:text-ink"
                  >
                    {isCollapsed ? (
                      <>
                        Expand Vault <ChevronRight className="h-3.5 w-3.5" />
                      </>
                    ) : (
                      <>
                        Collapse Vault <ChevronDown className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                )}
              </div>

              {!isCollapsed && (
                <div className="space-y-3">
                  {stage.levels.map((lvl) => {
                    const info = getLevelStatus(lvl.slug, progressMap, mentorOverride);
                    const ratio = getLevelProgressRatio(info, pathMode);
                    const targetCount = pathMode === 'core' ? lvl.targetCore : lvl.targetTotal;
                    const pct =
                      info.isPublished && ratio.total > 0
                        ? Math.round((ratio.solved / ratio.total) * 100)
                        : 0;
                    const loadedLevel = levelBySlug.get(lvl.slug);
                    const isOpen = info.isPublished && expandedSlugs.has(lvl.slug);
                    const interactive = info.isPublished && info.status !== 'locked';

                    const topicProblems = loadedLevel
                      ? loadedLevel.problems.filter((p) =>
                          pathMode === 'core' ? p.path === 'core' || p.isBoss : true
                        )
                      : [];

                    return (
                      <div
                        key={lvl.slug}
                        className={`overflow-hidden rounded-xl border bg-surface transition ${
                          info.status === 'mastered'
                            ? 'border-teal-300 dark:border-teal-900'
                            : info.status === 'unlocked'
                              ? 'border-line-strong'
                              : info.status === 'locked'
                                ? 'border-amber-200 dark:border-amber-900/70'
                                : 'border-dashed border-line opacity-65'
                        }`}
                      >
                        {/* Accordion Topic Header */}
                        <div className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                          <button
                            type="button"
                            disabled={!info.isPublished}
                            onClick={() => info.isPublished && toggleExpanded(lvl.slug)}
                            className="flex min-w-0 flex-1 items-start gap-3 text-left disabled:cursor-default"
                          >
                            <span className="mt-0.5 text-ink-subtle">
                              {info.isPublished ? (
                                isOpen ? (
                                  <ChevronDown className="h-4 w-4 text-brand" />
                                ) : (
                                  <ChevronRight className="h-4 w-4" />
                                )
                              ) : (
                                <span className="block h-2 w-2 translate-y-1.5 rounded-full bg-zinc-300 dark:bg-neutral-700" />
                              )}
                            </span>
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-sm font-semibold text-ink">{lvl.title}</h3>
                                {info.status === 'mastered' && (
                                  <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-semibold text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
                                    Cleared
                                  </span>
                                )}
                                {info.status === 'unlocked' && (
                                  <span className="rounded bg-brand-soft px-1.5 py-0.5 text-[10px] font-semibold text-brand">
                                    Live
                                  </span>
                                )}
                                {info.status === 'locked' && (
                                  <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                                    <Lock className="h-2.5 w-2.5" /> Locked
                                  </span>
                                )}
                                {info.status === 'planned' && (
                                  <span className="text-[11px] text-ink-subtle">Planned</span>
                                )}
                              </div>
                              <p className="text-xs text-ink-muted">{lvl.summary}</p>
                              {info.status === 'locked' && (
                                <p className="text-[11px] text-amber-700 dark:text-amber-400">
                                  Clear Boss Fight in:{' '}
                                  {info.blockingPublishedPrereqs
                                    .map((slug) => stubBySlug.get(slug)?.title ?? slug)
                                    .join(', ')}
                                </p>
                              )}
                            </div>
                          </button>

                          <div className="flex shrink-0 items-center gap-4 pl-7 sm:pl-0">
                            {!isVault && (
                              <div className="flex items-center gap-2.5">
                                {info.isPublished && (
                                  <div className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-surface-muted sm:block">
                                    <div
                                      className={`h-full rounded-full transition-all ${
                                        info.status === 'mastered'
                                          ? 'bg-teal-600 dark:bg-teal-400'
                                          : 'bg-brand'
                                      }`}
                                      style={{ width: `${pct}%` }}
                                    />
                                  </div>
                                )}
                                <span className="font-mono text-xs text-ink-muted">
                                  {info.isPublished ? `${ratio.solved}/${ratio.total}` : `~${targetCount}`}
                                </span>
                              </div>
                            )}

                            {info.isPublished && (
                              <button
                                type="button"
                                disabled={!interactive}
                                onClick={() => onOpenLevel(lvl.slug)}
                                className="rounded-lg border border-brand-line bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand transition hover:bg-brand hover:text-white disabled:cursor-not-allowed disabled:opacity-40 dark:hover:text-black"
                              >
                                Guide
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Apna College DSA Sheet–style inline problems table */}
                        {isOpen && loadedLevel && (
                          <div className="overflow-x-auto border-t border-line">
                            <table className="w-full min-w-[620px] text-left text-xs">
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
                                {topicProblems.map((prob) => {
                                  const prog = progressMap[prob.id];
                                  const meta = prog ? RATING_META[prog.rating] : null;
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
                                          <span className="inline-block h-3.5 w-3.5 rounded-full border-2 border-line-strong" title="Not attempted" />
                                        )}
                                      </td>
                                      <td className="px-3 py-3">
                                        <button
                                          type="button"
                                          disabled={!interactive}
                                          onClick={() => onOpenProblem(prob)}
                                          className="text-left font-medium text-ink hover:text-brand disabled:opacity-50"
                                        >
                                          {prob.title}
                                          {prob.isBoss && (
                                            <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                                              Boss · Untagged
                                            </span>
                                          )}
                                        </button>
                                        <p className="mt-0.5 line-clamp-1 text-[11px] text-ink-subtle">
                                          {prob.isBoss && !prog
                                            ? 'Tags hidden until attempted — unlocks downstream levels.'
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
                                          disabled={!interactive}
                                          onClick={() => onOpenProblem(prob)}
                                          className="rounded-md bg-brand px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-brand-hover disabled:opacity-40 dark:text-black"
                                        >
                                          {prob.isBoss ? 'Start' : 'Focus'}
                                        </button>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
