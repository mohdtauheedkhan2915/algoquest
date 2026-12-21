import { allProblems, manifest, publishedLevels } from '../lib/content';
import { RATING_META } from '../lib/sm2';
import type { PathMode, ProblemProgress } from '../types/progress';

interface ProgressStripProps {
  progressMap: Record<string, ProblemProgress>;
  pathMode: PathMode;
}

export function ProgressStrip({ progressMap, pathMode }: ProgressStripProps) {
  const scoped = allProblems.filter((p) => (pathMode === 'core' ? p.path === 'core' : true));
  const isSolved = (id: string) => {
    const pr = progressMap[id];
    return Boolean(pr && RATING_META[pr.rating].grantsMasteryCredit);
  };

  const total = scoped.length;
  const solved = scoped.filter((p) => isSolved(p.id)).length;
  const overallPct = total > 0 ? Math.round((solved / total) * 100) : 0;

  const tiers = [
    {
      label: 'Easy',
      items: scoped.filter((p) => p.difficulty === 'Warmup' || p.difficulty === 'Easy'),
      barClass: 'bg-teal-600 dark:bg-teal-400',
      labelClass: 'text-teal-700 dark:text-teal-300',
    },
    {
      label: 'Medium',
      items: scoped.filter((p) => p.difficulty === 'Medium'),
      barClass: 'bg-amber-500 dark:bg-amber-400',
      labelClass: 'text-amber-700 dark:text-amber-300',
    },
    {
      label: 'Hard',
      items: scoped.filter((p) => p.difficulty === 'Hard'),
      barClass: 'bg-rose-600 dark:bg-rose-400',
      labelClass: 'text-rose-700 dark:text-rose-300',
    },
  ];

  return (
    <section className="rounded-xl border border-line bg-surface p-4 sm:p-5">
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        {/* Overall progress */}
        <div className="min-w-0 flex-1 space-y-2 md:max-w-sm">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-semibold text-ink">
              {publishedLevels.length < manifest.targets.mainLevels
                ? `${pathMode === 'core' ? 'Core' : 'Full'} · Live Slice (${publishedLevels.length}/${manifest.targets.mainLevels})`
                : `${pathMode === 'core' ? 'Core' : 'Full'} Path (${publishedLevels.length}/${manifest.targets.mainLevels} levels)`}
            </span>
            <span className="font-mono text-xs text-ink-muted">
              <strong className="text-brand">{overallPct}%</strong> · {solved}/{total} solved
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
            <div
              className="h-full rounded-full bg-brand transition-all duration-300"
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </div>

        {/* Easy / Medium / Hard bars */}
        <div className="grid flex-1 grid-cols-3 gap-4 md:max-w-md">
          {tiers.map((tier) => {
            const tTotal = tier.items.length;
            const tSolved = tier.items.filter((p) => isSolved(p.id)).length;
            const pct = tTotal > 0 ? Math.round((tSolved / tTotal) * 100) : 0;
            return (
              <div key={tier.label} className="space-y-1.5">
                <div className="flex items-baseline justify-between text-xs">
                  <span className={`font-semibold ${tier.labelClass}`}>{tier.label}</span>
                  <span className="font-mono text-[11px] text-ink-subtle">
                    {tTotal > 0 ? `${tSolved}/${tTotal}` : '0'}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${tier.barClass}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
