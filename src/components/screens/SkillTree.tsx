import { useMemo, useState } from 'react';
import { Check, ChevronDown, ChevronRight, ExternalLink, Lock, Search, SlidersHorizontal, X } from 'lucide-react';
import { allProblems, levelBySlug, publishedLevels, stages, stubBySlug } from '../../lib/content';
import { findFrontierLevelSlug, getLevelProgressRatio, getLevelStatus } from '../../lib/dag';
import { RATING_META } from '../../lib/sm2';
import { getDifficultyTextClass, getRatingDotClass } from '../../lib/styles';
import type { LoadedProblem } from '../../types/content';
import type { MasteryRating, PathMode, ProblemProgress } from '../../types/progress';

type DifficultyFilter = 'all' | 'Easy' | 'Medium' | 'Hard';
type PlatformFilter = 'all' | 'LeetCode' | 'GeeksforGeeks';
type StatusFilter = 'all' | 'unsolved' | MasteryRating;

interface SkillTreeProps {
  progressMap: Record<string, ProblemProgress>;
  pathMode: PathMode;
  onChangePathMode: (mode: PathMode) => void;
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
  onChangePathMode,
  mentorOverride,
  bonusVaultExpanded,
  onToggleBonusVault,
  onToggleMentorOverride,
  onOpenLevel,
  onOpenProblem,
}: SkillTreeProps) {
  const [expandedSlugs, setExpandedSlugs] = useState<Set<string>>(
    () => new Set([findFrontierLevelSlug(progressMap, mentorOverride)])
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>('all');
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

  const coreCount = useMemo(
    () => allProblems.filter((p) => p.path === 'core').length,
    []
  );
  const fullCount = allProblems.length;

  const scoped = useMemo(
    () => allProblems.filter((p) => (pathMode === 'core' ? p.path === 'core' : true)),
    [pathMode]
  );

  const isMastered = (id: string) => {
    const pr = progressMap[id];
    return Boolean(pr && RATING_META[pr.rating].grantsMasteryCredit);
  };

  const totalSolved = scoped.filter((p) => isMastered(p.id)).length;
  const overallPct = scoped.length > 0 ? Math.round((totalSolved / scoped.length) * 100) : 0;

  const easyAll = scoped.filter((p) => p.difficulty === 'Warmup' || p.difficulty === 'Easy');
  const medAll = scoped.filter((p) => p.difficulty === 'Medium');
  const hardAll = scoped.filter((p) => p.difficulty === 'Hard');

  const activeFilterCount =
    (difficultyFilter !== 'all' ? 1 : 0) +
    (platformFilter !== 'all' ? 1 : 0) +
    (statusFilter !== 'all' ? 1 : 0);

  const isFiltering = searchQuery.trim() !== '' || activeFilterCount > 0;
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
          hideText ? '' : prob.patterns.join(' '),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(normalizedQuery)) return false;
      }
      return true;
    };
  }, [difficultyFilter, platformFilter, statusFilter, normalizedQuery, progressMap]);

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

  const clearFilters = () => {
    setSearchQuery('');
    setDifficultyFilter('all');
    setPlatformFilter('all');
    setStatusFilter('all');
  };

  const toggleExpanded = (slug: string) => {
    setExpandedSlugs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  let runningIndex = 0;

  return (
    <div className="animate-fade-up space-y-6">
      {/* Header + minimal Core/Full switch */}
      <header className="flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Python DSA Sheet</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {publishedLevels.length} topics · {fullCount} free problems with hints &amp; solutions.
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <button
            type="button"
            onClick={() => onChangePathMode('core')}
            className={`border-b-2 pb-1 transition ${
              pathMode === 'core'
                ? 'border-brand font-semibold text-ink'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            Core ({coreCount})
          </button>
          <button
            type="button"
            onClick={() => onChangePathMode('full')}
            className={`border-b-2 pb-1 transition ${
              pathMode === 'full'
                ? 'border-brand font-semibold text-ink'
                : 'border-transparent text-ink-muted hover:text-ink'
            }`}
          >
            Full ({fullCount})
          </button>
        </div>
      </header>

      {/* Single sleek progress row */}
      <div className="space-y-2 border-y border-line py-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
          <span className="font-mono font-semibold text-ink">
            {totalSolved} / {scoped.length} solved
            <span className="ml-2 font-normal text-ink-subtle">({overallPct}%)</span>
          </span>
          <div className="flex items-center gap-4 font-mono text-[11px] text-ink-muted">
            <span>
              <span className="text-teal-700 dark:text-teal-400">Easy</span>{' '}
              {easyAll.filter((p) => isMastered(p.id)).length}/{easyAll.length}
            </span>
            <span>
              <span className="text-amber-700 dark:text-amber-400">Med</span>{' '}
              {medAll.filter((p) => isMastered(p.id)).length}/{medAll.length}
            </span>
            <span>
              <span className="text-rose-700 dark:text-rose-400">Hard</span>{' '}
              {hardAll.filter((p) => isMastered(p.id)).length}/{hardAll.length}
            </span>
          </div>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted">
          <div
            className="h-full rounded-full bg-brand transition-all duration-300"
            style={{ width: `${overallPct}%` }}
          />
        </div>
      </div>

      {/* Slim search + collapsible filter button */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search problems or topics..."
              aria-label="Search problems"
              className="w-full rounded-lg border border-line bg-surface py-2 pl-9 pr-3 text-sm text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition ${
              showFilters || activeFilterCount > 0
                ? 'border-brand-line bg-brand-soft text-brand'
                : 'border-line bg-surface text-ink-muted hover:text-ink'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
          </button>

          {isFiltering && (
            <button
              type="button"
              onClick={clearFilters}
              aria-label="Clear filters"
              className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-2 text-xs text-ink-muted hover:text-ink"
            >
              <X className="h-3.5 w-3.5" /> Clear
            </button>
          )}
        </div>

        {showFilters && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line bg-surface-elevated p-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by difficulty"
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value as DifficultyFilter)}
                className="rounded-md border border-line bg-surface px-2.5 py-1.5 text-ink focus:border-brand focus:outline-none"
              >
                <option value="all">All difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>

              <select
                aria-label="Filter by platform"
                value={platformFilter}
                onChange={(e) => setPlatformFilter(e.target.value as PlatformFilter)}
                className="rounded-md border border-line bg-surface px-2.5 py-1.5 text-ink focus:border-brand focus:outline-none"
              >
                <option value="all">All platforms</option>
                <option value="LeetCode">LeetCode</option>
                <option value="GeeksforGeeks">GeeksforGeeks</option>
              </select>

              <select
                aria-label="Filter by mastery status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
                className="rounded-md border border-line bg-surface px-2.5 py-1.5 text-ink focus:border-brand focus:outline-none"
              >
                <option value="all">All statuses</option>
                <option value="unsolved">Unattempted</option>
                <option value="solved_alone">Solved Alone</option>
                <option value="solved_hint">Solved w/ Hint</option>
                <option value="read_editorial">Read Editorial</option>
                <option value="revisit_later">Revisit Later</option>
              </select>
            </div>

            <label className="inline-flex cursor-pointer items-center gap-2 text-ink-muted">
              <input
                type="checkbox"
                checked={!mentorOverride}
                onChange={onToggleMentorOverride}
                className="h-3.5 w-3.5 accent-brand"
              />
              Lock topics behind Boss Fights
            </label>
          </div>
        )}
      </div>

      {/* Empty filter state */}
      {isFiltering && matchingCount === 0 && (
        <div className="space-y-2 py-12 text-center">
          <p className="text-sm text-ink">No problems match your filters.</p>
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-semibold text-brand hover:underline"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Clean numbered topic accordions */}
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

          return (
            <section key={stage.id} className="space-y-2">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                  {stage.shortTitle}
                  {isVault ? ' · Optional (beyond SWE interviews)' : ''}
                </h2>
                {isVault && (
                  <button
                    type="button"
                    onClick={onToggleBonusVault}
                    className="text-xs text-ink-muted hover:text-ink"
                  >
                    {isCollapsed ? 'Show' : 'Hide'}
                  </button>
                )}
              </div>

              {!isCollapsed && (
                <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
                  {stage.levels.map((lvl) => {
                    if (!isVault) runningIndex += 1;
                    const displayNum = isVault ? '·' : String(runningIndex).padStart(2, '0');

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
                      <div key={lvl.slug}>
                        <button
                          type="button"
                          disabled={!info.isPublished}
                          onClick={() => info.isPublished && toggleExpanded(lvl.slug)}
                          aria-expanded={info.isPublished ? isOpen : undefined}
                          className="relative flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left transition hover:bg-surface-elevated disabled:cursor-default disabled:opacity-55 disabled:hover:bg-transparent sm:px-5"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="text-ink-subtle">
                              {info.isPublished ? (
                                isOpen ? (
                                  <ChevronDown className="h-4 w-4 text-brand" />
                                ) : (
                                  <ChevronRight className="h-4 w-4" />
                                )
                              ) : (
                                <span className="inline-block w-4 text-center">–</span>
                              )}
                            </span>
                            {!isVault && (
                              <span className="w-5 shrink-0 font-mono text-xs text-ink-subtle">
                                {displayNum}
                              </span>
                            )}
                            <span className="truncate text-sm font-medium text-ink">
                              {lvl.title}
                            </span>
                            {info.status === 'locked' && (
                              <Lock className="h-3.5 w-3.5 shrink-0 text-ink-subtle" />
                            )}
                          </div>

                          <span className="shrink-0 font-mono text-xs text-ink-muted">
                            {info.isPublished ? (
                              <>
                                <span className={pct === 100 ? 'font-semibold text-teal-ink' : ''}>
                                  {ratio.solved}
                                </span>
                                <span className="text-ink-subtle"> / {ratio.total}</span>
                              </>
                            ) : (
                              <span className="text-ink-subtle">~{targetCount}</span>
                            )}
                          </span>

                          {info.isPublished && pct > 0 && !isOpen && (
                            <span
                              className={`pointer-events-none absolute bottom-0 left-0 h-0.5 ${
                                pct === 100 ? 'bg-teal-600 dark:bg-teal-400' : 'bg-brand/60'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          )}
                        </button>

                        {isOpen && loadedLevel && (
                          <div className="border-t border-line bg-surface-elevated/45">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2 text-xs sm:px-5">
                              <span className="text-ink-muted">
                                {info.status === 'locked'
                                  ? `Locked — clear Boss Fight in ${info.blockingPublishedPrereqs
                                      .map((s) => stubBySlug.get(s)?.title ?? s)
                                      .join(', ')}`
                                  : lvl.summary}
                              </span>
                              <button
                                type="button"
                                onClick={() => onOpenLevel(lvl.slug)}
                                className="shrink-0 font-medium text-brand hover:underline"
                              >
                                Guide &amp; Gotchas →
                              </button>
                            </div>

                            <div className="divide-y divide-line">
                              {topicProblems.map((prob) => {
                                const prog = progressMap[prob.id];
                                const meta = prog ? RATING_META[prog.rating] : null;
                                const isSolvedAlone = prog?.rating === 'solved_alone';
                                return (
                                  <div
                                    key={prob.id}
                                    className="flex items-center gap-3 px-4 py-2.5 text-sm transition hover:bg-surface sm:px-5"
                                  >
                                    {/* Status circle */}
                                    <button
                                      type="button"
                                      disabled={!interactive}
                                      onClick={() => onOpenProblem(prob)}
                                      title={meta ? meta.label : 'Open problem'}
                                      aria-label={meta ? `${prob.title} (${meta.label})` : `Open ${prob.title}`}
                                      className="flex h-5 w-5 shrink-0 items-center justify-center disabled:opacity-40"
                                    >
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
                                    </button>

                                    {/* Problem title */}
                                    <button
                                      type="button"
                                      disabled={!interactive}
                                      onClick={() => onOpenProblem(prob)}
                                      className="min-w-0 flex-1 truncate text-left text-sm text-ink hover:text-brand disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                      {prob.title}
                                      {prob.isBoss && (
                                        <span className="ml-2 text-[11px] font-normal text-amber-700 dark:text-amber-400">
                                          Boss
                                        </span>
                                      )}
                                    </button>

                                    {/* Difficulty (plain colored text, no pill noise) */}
                                    <span
                                      className={`hidden w-16 shrink-0 text-right text-xs font-medium sm:inline ${getDifficultyTextClass(prob.difficulty)}`}
                                    >
                                      {prob.difficulty === 'Warmup' ? 'Easy' : prob.difficulty}
                                    </span>

                                    {/* Platform link */}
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
