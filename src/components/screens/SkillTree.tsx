import { ChevronDown, ChevronRight } from 'lucide-react';
import { stages, stubBySlug } from '../../lib/content';
import { getLevelProgressRatio, getLevelStatus } from '../../lib/dag';
import type { PathMode, ProblemProgress } from '../../types/progress';

interface SkillTreeProps {
  progressMap: Record<string, ProblemProgress>;
  pathMode: PathMode;
  mentorOverride: boolean;
  bonusVaultExpanded: boolean;
  onToggleBonusVault: () => void;
  onToggleMentorOverride: () => void;
  onOpenLevel: (slug: string) => void;
  onOpenBossFight: (levelSlug: string) => void;
}

export function SkillTree({
  progressMap,
  pathMode,
  mentorOverride,
  bonusVaultExpanded,
  onToggleBonusVault,
  onToggleMentorOverride,
  onOpenLevel,
  onOpenBossFight,
}: SkillTreeProps) {
  return (
    <div className="animate-fade-up mx-auto max-w-4xl space-y-10">
      <header className="flex flex-col justify-between gap-4 border-b border-line pb-6 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Skill Tree</h1>
          <p className="text-sm text-ink-muted">
            Clear each level's untagged Boss Fight to unlock the next stage.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleMentorOverride}
          className="self-start text-xs text-ink-muted underline underline-offset-4 transition hover:text-ink sm:self-auto"
        >
          {mentorOverride ? 'Re-enable unlock gates' : 'Preview locked levels'}
        </button>
      </header>

      <div className="space-y-8">
        {stages.map((stage) => {
          const isVault = stage.isBonusVault;
          const isCollapsed = isVault && !bonusVaultExpanded;

          return (
            <section key={stage.id} className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-ink">{stage.title}</h2>
                  <p className="text-xs text-ink-subtle">
                    {isVault
                      ? stage.scopeNotice
                      : `${pathMode === 'core' ? `${stage.targetCore} Core` : `${stage.targetProblems} Full`} problems planned`}
                  </p>
                </div>

                {isVault && (
                  <button
                    type="button"
                    onClick={onToggleBonusVault}
                    className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink"
                  >
                    {isCollapsed ? (
                      <>
                        Show <ChevronRight className="h-3.5 w-3.5" />
                      </>
                    ) : (
                      <>
                        Hide <ChevronDown className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                )}
              </div>

              {!isCollapsed && (
                <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
                  {stage.levels.map((lvl) => {
                    const info = getLevelStatus(lvl.slug, progressMap, mentorOverride);
                    const ratio = getLevelProgressRatio(info, pathMode);
                    const targetCount = pathMode === 'core' ? lvl.targetCore : lvl.targetTotal;
                    const interactive = info.isPublished && info.status !== 'locked';

                    const statusLabel =
                      info.status === 'mastered'
                        ? 'Cleared'
                        : info.status === 'unlocked'
                          ? 'Open'
                          : info.status === 'locked'
                            ? 'Locked'
                            : 'Planned';

                    const statusDot =
                      info.status === 'mastered'
                        ? 'bg-emerald-600 dark:bg-emerald-400'
                        : info.status === 'unlocked'
                          ? 'bg-ink'
                          : info.status === 'locked'
                            ? 'bg-amber-500'
                            : 'bg-zinc-300 dark:bg-neutral-700';

                    return (
                      <div
                        key={lvl.slug}
                        className={`flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between ${
                          info.status === 'planned' ? 'opacity-55' : ''
                        }`}
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`h-2 w-2 shrink-0 rounded-full ${statusDot}`} />
                            <h3 className="text-sm font-medium text-ink">{lvl.title}</h3>
                            <span className="text-xs text-ink-subtle">{statusLabel}</span>
                          </div>
                          <p className="pl-4 text-xs text-ink-muted">{lvl.summary}</p>
                          {lvl.prerequisites.length > 0 && info.status === 'locked' && (
                            <p className="pl-4 text-[11px] text-ink-subtle">
                              Requires:{' '}
                              {info.blockingPublishedPrereqs
                                .map((slug) => stubBySlug.get(slug)?.title ?? slug)
                                .join(', ')}
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 items-center gap-3 pl-4 sm:pl-0">
                          {!isVault && (
                            <span className="font-mono text-xs text-ink-subtle">
                              {info.isPublished ? `${ratio.solved}/${ratio.total}` : `~${targetCount}`}
                            </span>
                          )}

                          {info.isPublished && (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={!interactive}
                                onClick={() => onOpenLevel(lvl.slug)}
                                className="rounded-lg border border-line-strong px-3 py-1.5 text-xs font-medium text-ink transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                Guide
                              </button>
                              <button
                                type="button"
                                disabled={!interactive}
                                onClick={() => onOpenBossFight(lvl.slug)}
                                className="rounded-lg bg-ink px-3 py-1.5 text-xs font-medium text-canvas transition hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                {info.isBossCleared ? 'Review Boss' : 'Boss Fight'}
                              </button>
                            </div>
                          )}
                        </div>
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
