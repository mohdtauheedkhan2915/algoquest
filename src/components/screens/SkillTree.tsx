import { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, ExternalLink, Lock, Search, X } from 'lucide-react';
import { levelBySlug, stages, stubBySlug } from '../../lib/content';
import { findFrontierLevelSlug, getLevelProgressRatio, getLevelStatus } from '../../lib/dag';
import { RATING_META } from '../../lib/sm2';
import { getDifficultyBadgeClass, getPlatformDotClass, getPlatformTextClass } from '../../lib/styles';
import type { LoadedProblem } from '../../types/content';
import type { MasteryRating, PathMode, ProblemProgress } from '../../types/progress';
import { ProgressStrip } from '../ProgressStrip';

type DifficultyFilter = 'all' | 'Easy' | 'Medium' | 'Hard';
type PlatformFilter = 'all' | 'LeetCode' | 'CSES' | 'AtCoder' | 'HackerRank';
type StatusFilter = 'all' | 'unsolved' | MasteryRating;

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
  // Default-expand the learner's current unlocked frontier level instead of hardcoding Stage 0
  const [expandedSlugs, setExpandedSlugs] = useState<Set<string>>(
    () => new Set([findFrontierLevelSlug(progressMap, mentorOverride)])
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>('all');
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const isFiltering =
    searchQuery.trim() !== '' ||
    difficultyFilter !== 'all' ||
    platformFilter !== 'all' ||
    statusFilter !== 'all';

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesProblem = useMemo(() => {
    return (prob: LoadedProblem): boolean => {
      if (difficultyFilter !== 'all') {
        if (difficultyFilter === 'Easy') {
          if (prob.difficulty !== 'Easy' && prob.difficulty !== 'Warmup') return false;
        } else if (prob.difficulty !== difficultyFilter) {
          return false;
        }
      }
      if (platformFilter !== 'all' && prob.platform !== platformFilter) return false;
      const prog = progressMap[prob.id];
      if (statusFilter === 'unsolved' && prog) return false;
      if (
        statusFilter !== 'all' &&
        statusFilter !== 'unsolved' &&
        prog?.rating !== statusFilter
      ) {
        return false;
      }
      if (normalizedQuery) {
        const hideText =
          prob.isBoss && !(prog && RATING_META[prog.rating].grantsMasteryCredit);
        const hay = [
          prob.title,
          prob.platform,
          prob.levelTitle,
          hideText ? '' : prob.whyThisProblem,
          hideText ? '' : prob.patterns.join(' '),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(normalizedQuery)) return false;
      }
      return true;
    };
  }, [difficultyFilter, platformFilter, statusFilter, normalizedQuery, progressMap]);

  const clearFilters = () => {
    setSearchQuery('');
    setDifficultyFilter('all');
    setPlatformFilter('all');
    setStatusFilter('all');
  };

  const matchingCount = useMemo(() => {
    if (!isFiltering) return -1;
    let count = 0;
    for (const stage of stages) {
      if (stage.isBonusVault && !bonusVaultExpanded) continue;
      for (const lvl of stage.levels) {
        const loaded = levelBySlug.get(lvl.slug);
        if (!loaded) continue;
        count += loaded.problems
          .filter((p) => (pathMode === 'core' ? p.path === 'core' || p.isBoss : true))
          .filter(matchesProblem).length;
      }
    }
    return count;
  }, [isFiltering, bonusVaultExpanded, pathMode, matchesProblem]);

  const toggleExpanded = (slug: string) => {
    setExpandedSlugs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  return (
    <div className="animate-fade-up mx-auto max-w-5xl space-y-6">
      {/* Header */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            DSA Sheet & Skill Tree
          </h1>
          <p className="text-sm text-ink-muted">
            All topics open by default — jump straight to whatever you need today.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleMentorOverride}
          className="self-start rounded-lg border border-line bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink-muted transition hover:border-line-strong hover:text-ink sm:self-auto"
        >
          {mentorOverride ? 'Turn on Boss Fight gates' : 'Unlock all topics'}
        </button>
      </header>

      {/* Overall + E/M/H Progress Strip */}
      <ProgressStrip progressMap={progressMap} pathMode={pathMode} />

      {/* Minimal Search & Filter Bar */}
      <div className="flex flex-col gap-2.5 rounded-xl border border-line bg-surface-elevated p-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search problem, topic, or pattern..."
            aria-label="Search problems"
            className="w-full rounded-lg border border-line bg-surface py-1.5 pl-8 pr-3 text-xs text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by difficulty"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as DifficultyFilter)}
            className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-brand focus:outline-none"
          >
            <option value="all">All difficulties</option>
            <option value="Easy">Easy / Warmup</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>

          <select
            aria-label="Filter by platform"
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value as PlatformFilter)}
            className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-brand focus:outline-none"
          >
            <option value="all">All platforms</option>
            <option value="LeetCode">LeetCode</option>
            <option value="CSES">CSES</option>
            <option value="AtCoder">AtCoder</option>
            <option value="HackerRank">HackerRank</option>
          </select>

          <select
            aria-label="Filter by mastery status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-ink focus:border-brand focus:outline-none"
          >
            <option value="all">All statuses</option>
            <option value="unsolved">Unattempted</option>
            <option value="solved_alone">Solved Alone</option>
            <option value="solved_hint">Solved w/ Hint</option>
            <option value="read_editorial">Read Editorial</option>
            <option value="revisit_later">Revisit Later</option>
          </select>

          {isFiltering && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-brand hover:underline"
            >
              <X className="h-3 w-3" /> Clear
            </button>
          )}
        </div>
      </div>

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
      {isFiltering && matchingCount === 0 ? (
        <div className="space-y-3 rounded-xl border border-line bg-surface-elevated px-6 py-10 text-center">
          <p className="text-sm font-medium text-ink">No problems match your filters.</p>
          <p className="text-xs text-ink-muted">
            Try clearing the search query or switching difficulty, platform, or status back to all.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="rounded-lg bg-brand px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-hover dark:text-black"
          >
            Clear filters
          </button>
        </div>
      ) : null}

      <div className="space-y-8">
        {stages.map((stage) => {
          const isVault = stage.isBonusVault;
          const isCollapsed = isVault && !bonusVaultExpanded;
          const stageHasVisibleLevels =
            !isFiltering ||
            isCollapsed ||
            stage.levels.some((lvl) => {
              const loaded = levelBySlug.get(lvl.slug);
              if (!loaded) return false;
              return loaded.problems
                .filter((p) => (pathMode === 'core' ? p.path === 'core' || p.isBoss : true))
                .some(matchesProblem);
            });
          if (isFiltering && !stageHasVisibleLevels) return null;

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
                      : `${pathMode === 'core' ? `${stage.targetCore} Core` : `${stage.targetProblems} Full`} roadmap target`}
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
                    const interactive = info.isPublished && info.status !== 'locked';

                    const topicProblems = loadedLevel
                      ? loadedLevel.problems
                          .filter((p) => (pathMode === 'core' ? p.path === 'core' || p.isBoss : true))
                          .filter(matchesProblem)
                      : [];
                    if (isFiltering && (!info.isPublished || topicProblems.length === 0)) {
                      return null;
                    }
                    const isOpen = info.isPublished && (isFiltering || expandedSlugs.has(lvl.slug));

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
                            aria-expanded={info.isPublished ? isOpen : undefined}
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

                        {isOpen && loadedLevel && (
                          <div className="border-t border-line">
                            {/* Mobile stacked cards (zero horizontal scroll) */}
                            <div className="divide-y divide-line sm:hidden">
                              {topicProblems.map((prob) => {
                                const prog = progressMap[prob.id];
                                const meta = prog ? RATING_META[prog.rating] : null;
                                const maskBoss =
                                  prob.isBoss &&
                                  !(prog && RATING_META[prog.rating].grantsMasteryCredit);
                                return (
                                  <div
                                    key={prob.id}
                                    className={`space-y-2 p-4 ${
                                      prob.isBoss
                                        ? 'border-l-4 border-l-amber-500 bg-amber-50/25 dark:bg-amber-950/10'
                                        : ''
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
                                        <span className="h-3 w-3 rounded-full border-2 border-line-strong" />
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
                                      <span
                                        className={`inline-flex items-center gap-1 text-[11px] font-medium ${getPlatformTextClass(prob.platform)}`}
                                      >
                                        <span className={`h-1.5 w-1.5 rounded-full ${getPlatformDotClass(prob.platform)}`} />
                                        {prob.platform}
                                      </span>
                                    </div>
                                    <p className="text-sm font-medium text-ink">
                                      {prob.title}
                                      {prob.isBoss && (
                                        <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                                          Boss
                                        </span>
                                      )}
                                    </p>
                                    <p className="text-xs text-ink-subtle">
                                      {maskBoss
                                        ? prob.id === loadedLevel.bossProblemId
                                          ? 'Tags hidden until solved — unlocks downstream levels.'
                                          : 'Tags hidden until solved — 45-min mixed practice.'
                                        : prob.whyThisProblem}
                                    </p>
                                    <div className="flex items-center justify-between pt-1">
                                      <a
                                        href={prob.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink"
                                      >
                                        External <ExternalLink className="h-3 w-3" />
                                      </a>
                                      <button
                                        type="button"
                                        disabled={!interactive}
                                        onClick={() => onOpenProblem(prob)}
                                        className="rounded-md bg-brand px-3 py-1 text-xs font-semibold text-white disabled:opacity-40 dark:text-black"
                                      >
                                        {prob.isBoss ? 'Start' : 'Focus'}
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {/* Desktop inline sheet table */}
                            <div className="hidden overflow-x-auto sm:block">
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
                                  {topicProblems.map((prob) => {
                                    const prog = progressMap[prob.id];
                                    const meta = prog ? RATING_META[prog.rating] : null;
                                    const maskBoss =
                                      prob.isBoss &&
                                      !(prog && RATING_META[prog.rating].grantsMasteryCredit);
                                    return (
                                      <tr
                                        key={prob.id}
                                        className={`transition hover:bg-surface-elevated ${
                                          prob.isBoss
                                            ? 'border-l-4 border-l-amber-500 bg-amber-50/25 dark:bg-amber-950/10'
                                            : ''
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
                                            <span
                                              className="inline-block h-3.5 w-3.5 rounded-full border-2 border-line-strong"
                                              title="Not attempted"
                                            />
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
                                          <p className="mt-0.5 line-clamp-1 text-[11px] text-ink-subtle">
                                            {maskBoss
                                              ? prob.id === loadedLevel.bossProblemId
                                                ? 'Tags hidden until solved — unlocks downstream levels.'
                                                : 'Tags hidden until solved — 45-min mixed practice.'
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
                                            <span
                                              className={`h-2 w-2 rounded-full ${getPlatformDotClass(prob.platform)}`}
                                            />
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
