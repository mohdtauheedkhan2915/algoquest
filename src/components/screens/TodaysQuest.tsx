import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Swords,
  Target,
} from 'lucide-react';
import { authoredStats, canonicalPythonGotchas, manifest } from '../../lib/content';
import { buildDailyQuest } from '../../lib/quest';
import { daysBetween, RATING_META, toLocalDateKey } from '../../lib/sm2';
import type { LoadedProblem } from '../../types/content';
import type { PathMode, ProblemProgress } from '../../types/progress';

interface TodaysQuestProps {
  progressMap: Record<string, ProblemProgress>;
  pathMode: PathMode;
  mentorOverride: boolean;
  xp: number;
  streak: number;
  onOpenProblem: (problem: LoadedProblem) => void;
  onOpenLevelGuide: (levelSlug: string) => void;
  onOpenSkillTree: () => void;
}

export function TodaysQuest({
  progressMap,
  pathMode,
  mentorOverride,
  xp,
  streak,
  onOpenProblem,
  onOpenLevelGuide,
  onOpenSkillTree,
}: TodaysQuestProps) {
  const todayKey = toLocalDateKey();
  const quest = buildDailyQuest(progressMap, pathMode, mentorOverride, todayKey);

  const ratedCount = Object.keys(progressMap).length;
  const masteredCount = Object.values(progressMap).filter(
    (p) => RATING_META[p.rating].grantsMasteryCredit
  ).length;

  return (
    <div className="animate-fade-up space-y-6">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-3xl border border-line bg-surface p-6 sm:p-8">
        <div className="subtle-grid pointer-events-none absolute inset-0 opacity-60" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-500">
              <Sparkles className="h-3.5 w-3.5" /> Today's Quest · {todayKey}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              {ratedCount === 0
                ? 'Start your Python-first DSA climb.'
                : quest.dueReviews.length > 0
                  ? `${quest.dueReviews.length} review${quest.dueReviews.length === 1 ? '' : 's'} due + ${quest.newProblems.length} fresh quest${quest.newProblems.length === 1 ? '' : 's'}.`
                  : quest.newProblems.length > 0
                    ? `Clear ${quest.newProblems.length} focused problem${quest.newProblems.length === 1 ? '' : 's'} today.`
                    : 'Current vertical-slice frontier conquered!'}
            </h1>
            <p className="text-sm leading-relaxed text-ink-muted">
              No bloated 450-problem lists, no paywalls, no accounts. Solve strictly free external problems,
              rate your recall honestly with 4-state SM-2 lite intervals, and pass untagged Boss Fights to unlock the next level.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-2xl border border-line bg-surface-elevated px-4 py-3 text-center">
              <p className="inline-flex items-center gap-1 font-mono text-lg font-extrabold text-amber-400">
                <Flame className="h-4 w-4" /> {streak}
              </p>
              <p className="text-[11px] text-ink-subtle">Day Streak</p>
            </div>
            <div className="rounded-2xl border border-line bg-surface-elevated px-4 py-3 text-center">
              <p className="font-mono text-lg font-extrabold text-emerald-500">{masteredCount}</p>
              <p className="text-[11px] text-ink-subtle">Mastered</p>
            </div>
            <div className="rounded-2xl border border-line bg-surface-elevated px-4 py-3 text-center">
              <p className="font-mono text-lg font-extrabold text-indigo-400">{xp}</p>
              <p className="text-[11px] text-ink-subtle">Total XP</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main 2-column Quest Board */}
      <div className="grid gap-6 xl:grid-cols-3">
        {/* Left 2 cols: New Problems + Due Reviews */}
        <div className="space-y-6 xl:col-span-2">
          {/* 1–2 New Problems */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-ink-muted">
                <Target className="h-4 w-4 text-emerald-500" />
                New Problems ({pathMode === 'core' ? 'Core Path' : 'Full Path'})
              </h2>
              <button
                type="button"
                onClick={onOpenSkillTree}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-500 hover:underline"
              >
                View Skill Tree <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {quest.newProblems.length === 0 ? (
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-500" />
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-ink">
                      {quest.allPublishedDone
                        ? `You touched all ${pathMode === 'core' ? authoredStats.coreProblems : authoredStats.totalProblems} authored vertical-slice problems!`
                        : 'Unlock the next level by clearing the active Boss Fight.'}
                    </p>
                    <p className="text-xs text-ink-muted">
                      Remaining levels ({manifest.targets.mainLevels - authoredStats.publishedLevelCount} main + {manifest.targets.bonusVaultLevels} Bonus Vault) are mapped in the Skill Tree and ready to author next.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {quest.newProblems.map((prob) => (
                  <button
                    key={prob.id}
                    type="button"
                    onClick={() => onOpenProblem(prob)}
                    className="group flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-5 text-left transition hover:border-emerald-500/50 hover:bg-surface-elevated"
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {prob.isBoss ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-400">
                            <Swords className="h-3 w-3" /> Boss Fight · Untagged
                          </span>
                        ) : (
                          <span className="rounded-full border border-line bg-surface-muted px-2 py-0.5 font-mono text-[10px] font-semibold text-ink-muted">
                            {prob.levelTitle}
                          </span>
                        )}
                        <span className="rounded-full border border-line px-2 py-0.5 text-[10px] font-semibold text-ink-subtle">
                          {prob.platform} · {prob.difficulty}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-ink transition group-hover:text-emerald-500">
                        {prob.title}
                      </h3>

                      <p className="text-xs leading-relaxed text-ink-muted">
                        {prob.isBoss
                          ? 'Pattern tags are masked until attempted. Use the built-in countdown timer for interview realism.'
                          : prob.whyThisProblem}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs font-semibold text-emerald-500">
                      <span>Open Focus Drawer</span>
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Due SM-2 Reviews */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-ink-muted">
                <RotateCcw className="h-4 w-4 text-rose-400" />
                Due SM-2 Reviews ({quest.dueReviews.length})
              </h2>
              <span className="font-mono text-[11px] text-ink-subtle">
                Alone ~14–21d · Hint ~5d · Editorial ~2d
              </span>
            </div>

            {quest.dueReviews.length === 0 ? (
              <div className="rounded-2xl border border-line bg-surface px-5 py-4 text-sm text-ink-muted">
                <div className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-emerald-500" />
                  <span>
                    Queue is clear for today. Rate problems honestly as you solve them—reviews surface here automatically when due.
                  </span>
                </div>
              </div>
            ) : (
              <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
                {quest.dueReviews.map((prob) => {
                  const prog = progressMap[prob.id]!;
                  const overdueDays = daysBetween(prog.dueAt, todayKey);
                  return (
                    <button
                      key={prob.id}
                      type="button"
                      onClick={() => onOpenProblem(prob)}
                      className="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-surface-elevated"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate text-sm font-semibold text-ink">
                            {prob.title}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                              RATING_META[prog.rating].badgeClass
                            }`}
                          >
                            {RATING_META[prog.rating].shortLabel}
                          </span>
                        </div>
                        <p className="text-xs text-ink-subtle">
                          {prob.levelTitle} · {prob.platform}
                        </p>
                      </div>
                      <span className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-rose-400">
                        {overdueDays > 0 ? `${overdueDays}d overdue` : 'Due today'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Col: Optional Daily Concept + Daily Python Gotcha */}
        <div className="space-y-6">
          {quest.conceptLevel && (
            <section className="rounded-2xl border border-indigo-500/25 bg-surface p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
                  <BookOpen className="h-3.5 w-3.5" /> Optional Concept
                </span>
                <span className="rounded-full border border-line bg-surface-elevated px-2 py-0.5 text-[10px] text-ink-muted">
                  {quest.conceptLevel.title}
                </span>
              </div>
              <h3 className="text-base font-bold text-ink">
                {quest.conceptLevel.dailyConcept.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                {quest.conceptLevel.dailyConcept.summary}
              </p>
              <pre className="code-block mt-3 overflow-x-auto rounded-xl border border-line p-3 text-[11px] leading-relaxed">
                <code>{quest.conceptLevel.dailyConcept.snippet}</code>
              </pre>
              <button
                type="button"
                onClick={() => onOpenLevelGuide(quest.conceptLevel!.slug)}
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-400 hover:underline"
              >
                Read 1-page visual guide <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </section>
          )}

          {/* Python Gotcha of the Day */}
          <section className="rounded-2xl border border-rose-500/25 bg-surface p-5">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-rose-400">
                <ShieldAlert className="h-3.5 w-3.5" /> Python Gotcha Spotlight
              </span>
              <span className="rounded border border-rose-500/30 bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-rose-400">
                {quest.dailyGotcha.severity}
              </span>
            </div>
            <h3 className="text-sm font-bold text-ink">{quest.dailyGotcha.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-ink-muted">
              {quest.dailyGotcha.summary}
            </p>
            <pre className="code-block mt-3 overflow-x-auto rounded-xl border border-emerald-500/25 p-3 text-[11px] leading-relaxed">
              <code>{quest.dailyGotcha.fix}</code>
            </pre>
            <p className="mt-2.5 text-[11px] text-ink-subtle">
              See all {canonicalPythonGotchas.length} Python gotchas side-by-side inside any Level Guide.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
