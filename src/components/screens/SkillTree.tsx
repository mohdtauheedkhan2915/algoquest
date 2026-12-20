import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Lock,
  ShieldOff,
  Swords,
  Trophy,
  Unlock,
} from 'lucide-react';
import { levelBySlug, stages, stubBySlug } from '../../lib/content';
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
    <div className="animate-fade-up space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-line bg-surface p-6 sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-500">
            Curriculum DAG · 16 Core/Full Levels + 4 Bonus
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">
            Skill Tree
          </h1>
          <p className="max-w-2xl text-sm text-ink-muted">
            Every live level ends with an <strong className="text-ink">untagged Boss Fight</strong>. Clear it
            (Solved Alone or w/ Hint) to unlock downstream levels. Showing{' '}
            <strong className="text-ink">{pathMode === 'core' ? 'Core (~82)' : 'Full (140)'}</strong> targets.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleMentorOverride}
          className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
            mentorOverride
              ? 'border-amber-500/50 bg-amber-500/15 text-amber-400'
              : 'border-line bg-surface-elevated text-ink-muted hover:text-ink'
          }`}
        >
          {mentorOverride ? <Unlock className="h-4 w-4" /> : <ShieldOff className="h-4 w-4" />}
          {mentorOverride ? 'Mentor Override: ON' : 'Mentor Override: OFF'}
        </button>
      </div>

      {/* Stage Legend */}
      <div className="flex flex-wrap items-center gap-4 px-1 text-xs text-ink-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Mastered (Boss Cleared)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" /> Unlocked & Live
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Locked Behind Boss Gate
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-500/50" /> Planned Roadmap Slot
        </span>
      </div>

      {/* Stages */}
      <div className="space-y-6">
        {stages.map((stage) => {
          const isVault = stage.isBonusVault;
          const isCollapsed = isVault && !bonusVaultExpanded;

          const stageTone =
            stage.order === 0
              ? 'border-cyan-500/30 bg-cyan-500/8 text-cyan-400'
              : stage.order === 1
                ? 'border-emerald-500/30 bg-emerald-500/8 text-emerald-500'
                : stage.order === 2
                  ? 'border-amber-500/30 bg-amber-500/8 text-amber-400'
                  : 'border-rose-500/30 bg-rose-500/8 text-rose-400';

          return (
            <section
              key={stage.id}
              className={`rounded-3xl border border-line bg-surface p-5 sm:p-6 ${
                isVault ? 'border-dashed' : ''
              }`}
            >
              {/* Stage Header */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-bold ${stageTone}`}
                    >
                      {stage.title}
                    </span>
                    {!isVault ? (
                      <span className="font-mono text-xs text-ink-subtle">
                        Target: {pathMode === 'core' ? `${stage.targetCore} Core` : `${stage.targetProblems} Full`} problems
                      </span>
                    ) : (
                      <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-rose-400">
                        Beyond SWE job scope
                      </span>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
                    {stage.scopeNotice ?? stage.description}
                  </p>
                </div>

                {isVault && (
                  <button
                    type="button"
                    onClick={onToggleBonusVault}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-line-strong bg-surface-elevated px-3 py-1.5 text-xs font-semibold text-ink hover:border-rose-500/40"
                  >
                    {isCollapsed ? (
                      <>
                        Expand Vault <ChevronRight className="h-4 w-4" />
                      </>
                    ) : (
                      <>
                        Collapse Vault <ChevronDown className="h-4 w-4" />
                      </>
                    )}
                  </button>
                )}
              </div>

              {/* Level Nodes */}
              {!isCollapsed && (
                <div className="mt-5 grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
                  {stage.levels.map((lvl) => {
                    const info = getLevelStatus(lvl.slug, progressMap, mentorOverride);
                    const ratio = getLevelProgressRatio(info, pathMode);
                    const targetCount = pathMode === 'core' ? lvl.targetCore : lvl.targetTotal;
                    const pct =
                      info.isPublished && ratio.total > 0
                        ? Math.round((ratio.solved / ratio.total) * 100)
                        : 0;
                    const isInteractive = info.isPublished && info.status !== 'locked';
                    const loadedLevel = levelBySlug.get(lvl.slug);

                    const cardBorder =
                      info.status === 'mastered'
                        ? 'border-emerald-500/50 bg-emerald-500/5'
                        : info.status === 'unlocked'
                          ? 'border-indigo-500/45 bg-surface-elevated'
                          : info.status === 'locked'
                            ? 'border-amber-500/35 bg-surface-elevated/60'
                            : 'border-dashed border-line bg-surface-elevated/35 opacity-75';

                    return (
                      <div
                        key={lvl.slug}
                        className={`flex flex-col justify-between rounded-2xl border p-4 transition ${cardBorder}`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {info.status === 'mastered' && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-500">
                                  <Trophy className="h-3 w-3" /> Mastered
                                </span>
                              )}
                              {info.status === 'unlocked' && (
                                <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-indigo-400">
                                  Live · Unlocked
                                </span>
                              )}
                              {info.status === 'locked' && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-400">
                                  <Lock className="h-3 w-3" /> Boss-Gated
                                </span>
                              )}
                              {info.status === 'planned' && (
                                <span className="rounded-full border border-line bg-surface px-2 py-0.5 text-[10px] font-semibold uppercase text-ink-subtle">
                                  Planned
                                </span>
                              )}
                            </div>

                            {!isVault && (
                              <span className="font-mono text-[11px] font-semibold text-ink-subtle">
                                {info.isPublished ? `${ratio.solved}/${ratio.total}` : `~${targetCount}`}
                              </span>
                            )}
                          </div>

                          <div>
                            <h3 className="text-sm font-bold text-ink">{lvl.title}</h3>
                            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                              {lvl.summary}
                            </p>
                          </div>

                          {/* Prerequisites DAG links */}
                          {lvl.prerequisites.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1 text-[10px]">
                              <span className="font-mono text-ink-subtle">prereqs:</span>
                              {lvl.prerequisites.map((pre) => {
                                const preStub = stubBySlug.get(pre);
                                const isBlocking = info.blockingPublishedPrereqs.includes(pre);
                                return (
                                  <span
                                    key={pre}
                                    className={`rounded border px-1.5 py-0.5 font-mono ${
                                      isBlocking
                                        ? 'border-amber-500/40 bg-amber-500/10 text-amber-400'
                                        : preStub?.status === 'published'
                                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
                                          : 'border-line bg-surface text-ink-subtle'
                                    }`}
                                    title={
                                      preStub?.status === 'planned'
                                        ? 'Planned full-DAG prerequisite (soft-skipped while vertical slice is live)'
                                        : undefined
                                    }
                                  >
                                    {preStub?.title ?? pre}
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* Progress + Actions */}
                        {info.isPublished && (
                          <div className="mt-4 space-y-2.5 border-t border-line pt-3">
                            <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  info.status === 'mastered' ? 'bg-emerald-500' : 'bg-indigo-500'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>

                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                disabled={!isInteractive}
                                onClick={() => onOpenLevel(lvl.slug)}
                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                Open Guide <ArrowRight className="h-3.5 w-3.5" />
                              </button>

                              {loadedLevel && (
                                <button
                                  type="button"
                                  disabled={!isInteractive}
                                  onClick={() => onOpenBossFight(lvl.slug)}
                                  className="inline-flex items-center gap-1 rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 py-1.5 text-xs font-semibold text-amber-400 transition hover:bg-amber-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  <Swords className="h-3.5 w-3.5" />
                                  {info.isBossCleared ? 'Boss Cleared' : 'Boss Fight'}
                                </button>
                              )}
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
