import { useState } from 'react';
import {
  ArrowRight,
  Clock,
  ExternalLink,
  Lock,
  ShieldAlert,
  Swords,
  Trophy,
} from 'lucide-react';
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
  const isLocked = status.status === 'locked';

  const visibleProblems = level.problems.filter((p) =>
    pathMode === 'core' ? p.path === 'core' || p.isBoss : true
  );
  const regularProblems = visibleProblems.filter((p) => !p.isBoss);
  const bossProblem = level.problems.find((p) => p.isBoss);

  return (
    <div className="animate-fade-up space-y-6">
      {/* Level Picker Strip */}
      <div className="flex flex-wrap items-center gap-2">
        {publishedLevels.map((lvl) => {
          const st = getLevelStatus(lvl.slug, progressMap, mentorOverride);
          const isActive = lvl.slug === level.slug;
          return (
            <button
              key={lvl.slug}
              type="button"
              onClick={() => onSelectLevel(lvl.slug)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                isActive
                  ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-500'
                  : 'border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink'
              }`}
            >
              {st.status === 'mastered' && <Trophy className="h-3.5 w-3.5 text-emerald-500" />}
              {st.status === 'locked' && <Lock className="h-3.5 w-3.5 text-amber-400" />}
              <span>{lvl.title}</span>
            </button>
          );
        })}
      </div>

      {/* Level Hero */}
      <div className="rounded-3xl border border-line bg-surface p-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-indigo-500/35 bg-indigo-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase text-indigo-400">
                {level.stageId.replace('-', ' ')}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-line bg-surface-elevated px-2.5 py-0.5 font-mono text-[11px] text-ink-muted">
                <Clock className="h-3 w-3" /> ~{level.estimatedHours}h
              </span>
              <span className="rounded-full border border-line bg-surface-elevated px-2.5 py-0.5 font-mono text-[11px] text-ink-muted">
                {level.problems.filter((p) => p.path === 'core').length} Core / {level.problems.length} Full
              </span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              {level.title}
            </h1>
            <p className="max-w-2xl text-sm text-ink-muted">{level.subtitle}</p>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-line bg-surface-elevated p-1">
            <button
              type="button"
              onClick={() => setSubTab('guide')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                subTab === 'guide' ? 'bg-emerald-600 text-white' : 'text-ink-muted hover:text-ink'
              }`}
            >
              1-Page Guide
            </button>
            <button
              type="button"
              onClick={() => setSubTab('gotchas')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                subTab === 'gotchas' ? 'bg-rose-600 text-white' : 'text-ink-muted hover:text-ink'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" /> Python Gotchas
            </button>
          </div>
        </div>
      </div>

      {/* Locked notice if Boss Gate not yet passed */}
      {isLocked && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 px-5 py-3.5 text-xs text-ink-muted">
          <div className="flex items-center gap-2.5">
            <Lock className="h-4 w-4 shrink-0 text-amber-400" />
            <span>
              <strong className="text-ink">Boss-Gated Level:</strong> Clear the prerequisite Boss Fight ({status.blockingPublishedPrereqs.join(', ')}) to unlock this level normally—or toggle <strong className="text-amber-400">Mentor Override</strong> in Skill Tree.
            </span>
          </div>
        </div>
      )}

      {/* Main Content */}
      {subTab === 'guide' ? (
        <div className="space-y-6">
          <article className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
            <MarkdownView content={level.guideMd} />
          </article>

          {/* Compact Python Gotchas Card right beneath the guide */}
          <PythonGotchasCard
            gotchas={canonicalPythonGotchas}
            featuredIds={level.featuredGotchaIds}
          />
        </div>
      ) : (
        <div className="space-y-6">
          <PythonGotchasCard
            gotchas={canonicalPythonGotchas}
            featuredIds={level.featuredGotchaIds}
          />
          <article className="rounded-3xl border border-line bg-surface p-6 sm:p-8">
            <MarkdownView content={level.gotchasMd} />
          </article>
        </div>
      )}

      {/* Problem List */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold tracking-tight text-ink">
            Curated Free Problems ({regularProblems.length} drills + 1 Boss Fight)
          </h2>
          <span className="text-xs text-ink-subtle">
            Showing {pathMode === 'core' ? 'Core path' : 'Full path'} · Zero Premium links
          </span>
        </div>

        <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          {regularProblems.map((prob) => {
            const prog = progressMap[prob.id];
            const ratingMeta = prog ? RATING_META[prog.rating] : null;
            return (
              <div
                key={prob.id}
                className="flex flex-col gap-3 px-5 py-4 transition hover:bg-surface-elevated sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-ink-subtle">
                      #{String(prob.order).padStart(2, '0')}
                    </span>
                    <button
                      type="button"
                      onClick={() => onOpenProblem(prob)}
                      className="text-left text-sm font-bold text-ink hover:text-emerald-500"
                    >
                      {prob.title}
                    </button>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        prob.path === 'core'
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
                          : 'border-indigo-500/30 bg-indigo-500/10 text-indigo-400'
                      }`}
                    >
                      {prob.path}
                    </span>
                    <span className="rounded-full border border-line bg-surface-muted px-2 py-0.5 text-[10px] font-semibold text-ink-muted">
                      {prob.platform} · {prob.difficulty}
                    </span>
                    {ratingMeta && (
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${ratingMeta.badgeClass}`}
                      >
                        {ratingMeta.label} · {prog!.dueAt}
                      </span>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-ink-muted">{prob.whyThisProblem}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={prob.url}
                    target="_blank"
                    rel="noreferrer"
                    title="Open external problem"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface-elevated text-ink-muted hover:text-ink"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => onOpenProblem(prob)}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
                  >
                    Focus <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Untagged Boss Fight Gate Card */}
        {bossProblem && (() => {
          const bossProg = progressMap[bossProblem.id];
          const cleared = bossProg ? RATING_META[bossProg.rating].clearsBossGate : false;
          return (
            <div
              className={`rounded-2xl border p-5 ${
                cleared
                  ? 'border-emerald-500/45 bg-emerald-500/8'
                  : 'border-amber-500/45 bg-amber-500/8'
              }`}
            >
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        cleared
                          ? 'bg-emerald-500/20 text-emerald-500'
                          : 'bg-amber-500/20 text-amber-400'
                      }`}
                    >
                      {cleared ? <Trophy className="h-3.5 w-3.5" /> : <Swords className="h-3.5 w-3.5" />}
                      {cleared ? 'Boss Gate Cleared' : 'End-of-Level Boss Fight · Untagged'}
                    </span>
                    <span className="font-mono text-[11px] text-ink-muted">
                      {level.bossTimeLimitMinutes} min timer · {bossProblem.platform} · Free
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-ink">{bossProblem.title}</h3>
                  <p className="text-xs text-ink-muted">
                    {cleared
                      ? bossProblem.whyThisProblem
                      : 'Pattern tags stay hidden inside the Focus Drawer until attempted. Rate Solved Alone or w/ Hint to unlock downstream DAG levels.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenProblem(bossProblem)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold text-white transition ${
                    cleared ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-amber-600 hover:bg-amber-500'
                  }`}
                >
                  <Swords className="h-4 w-4" /> {cleared ? 'Review Boss' : 'Enter Boss Fight'}
                </button>
              </div>
            </div>
          );
        })()}
      </section>
    </div>
  );
}
