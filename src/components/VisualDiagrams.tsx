import { useState } from 'react';
import { ChevronRight, RotateCcw } from 'lucide-react';

export function VisualDiagram({ id }: { id: string }) {
  if (id === 'logic-budget') return <LogicBudgetDiagram />;
  if (id === 'prefix-sum') return <PrefixSumDiagram />;
  if (id === 'binary-search') return <BinarySearchDiagram />;
  return null;
}

function LogicBudgetDiagram() {
  const tiers = [
    { n: 'N ≤ 20', target: 'O(2ⁿ)', note: 'Backtracking' },
    { n: 'N ≤ 300', target: 'O(N³)', note: '3 nested loops' },
    { n: 'N ≤ 5×10³', target: 'O(N²)', note: 'Pairs / 2D DP' },
    { n: 'N ≤ 10⁵', target: 'O(N log N)', note: 'Sort / hash / BS' },
    { n: 'N ≤ 10⁹+', target: 'O(log N)', note: 'Math / BS answer' },
  ];

  return (
    <div className="my-6 rounded-xl border border-line bg-surface-elevated p-5">
      <p className="mb-1 text-xs font-medium text-ink-subtle">Mental model</p>
      <h3 className="mb-4 text-sm font-semibold text-ink">
        Pipeline & Python 3 constraint budget (~10⁷ ops/sec)
      </h3>

      <div className="mb-4 grid gap-2 sm:grid-cols-4">
        {[
          { step: '1', label: 'Parse', sub: 'Fast stdin / types' },
          { step: '2', label: 'Invariant', sub: 'What stays true?' },
          { step: '3', label: 'Edges', sub: '0, 1, ties, max N' },
          { step: '4', label: 'Emit', sub: 'Exact format & //' },
        ].map((item, idx) => (
          <div
            key={item.step}
            className="flex items-center gap-2.5 rounded-lg border border-line bg-surface px-3 py-2.5"
          >
            <span className="font-mono text-xs text-ink-subtle">{item.step}</span>
            <div>
              <p className="text-xs font-semibold text-ink">{item.label}</p>
              <p className="text-[11px] text-ink-subtle">{item.sub}</p>
            </div>
            {idx < 3 && <ChevronRight className="ml-auto hidden h-3.5 w-3.5 text-ink-subtle sm:block" />}
          </div>
        ))}
      </div>

      <div className="grid gap-2 sm:grid-cols-5">
        {tiers.map((tier) => (
          <div key={tier.n} className="rounded-lg border border-line bg-surface px-2.5 py-2 text-center">
            <p className="font-mono text-[11px] text-ink-subtle">{tier.n}</p>
            <p className="mt-0.5 font-mono text-xs font-semibold text-ink">{tier.target}</p>
            <p className="mt-0.5 text-[10px] text-ink-subtle">{tier.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function PrefixSumDiagram() {
  const nums = [3, 2, 4, 5, 1, 3];
  const pref = [0, 3, 5, 9, 14, 15, 18];
  const [range, setRange] = useState<[number, number]>([1, 4]);

  const [l, r] = range;
  const sumVal = pref[r + 1]! - pref[l]!;

  const handlePick = (idx: number) => {
    setRange(([prevL, prevR]) => {
      if (prevL === prevR && idx !== prevL) {
        return idx < prevL ? [idx, prevL] : [prevL, idx];
      }
      if (idx === prevL && prevL !== prevR) return [idx, idx];
      if (idx < prevL) return [idx, prevR];
      if (idx > prevR) return [prevL, idx];
      return [idx, idx];
    });
  };

  return (
    <div className="my-6 rounded-xl border border-line bg-surface-elevated p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-ink-subtle">Interactive mental model</p>
          <h3 className="text-sm font-semibold text-ink">
            Click any two cells to compute sum(l..r) in O(1)
          </h3>
        </div>
        <div className="rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-xs text-ink">
          pref[{r + 1}] - pref[{l}] = {sumVal}
        </div>
      </div>

      <div className="space-y-3 overflow-x-auto pb-1">
        <div className="flex min-w-[420px] items-center gap-1.5">
          <span className="w-12 font-mono text-xs text-ink-subtle">nums</span>
          <div className="w-11 text-center font-mono text-[11px] text-ink-subtle">—</div>
          {nums.map((val, i) => {
            const active = i >= l && i <= r;
            return (
              <button
                key={i}
                type="button"
                onClick={() => handlePick(i)}
                className={`flex h-11 w-11 flex-col items-center justify-center rounded-lg border font-mono transition ${
                  active
                    ? 'border-ink bg-ink text-canvas'
                    : 'border-line bg-surface text-ink-muted hover:border-line-strong'
                }`}
              >
                <span className="text-xs font-semibold">{val}</span>
                <span className="text-[9px] opacity-70">{i}</span>
              </button>
            );
          })}
        </div>

        <div className="flex min-w-[420px] items-center gap-1.5">
          <span className="w-12 font-mono text-xs text-ink-subtle">pref</span>
          {pref.map((val, i) => {
            const isLeft = i === l;
            const isRight = i === r + 1;
            return (
              <div
                key={i}
                className={`flex h-11 w-11 flex-col items-center justify-center rounded-lg border font-mono ${
                  isRight
                    ? 'border-emerald-600/50 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                    : isLeft
                      ? 'border-rose-600/50 bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200'
                      : 'border-line bg-surface text-ink-muted'
                }`}
              >
                <span className="text-xs font-semibold">{val}</span>
                <span className="text-[9px] opacity-70">p{i}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface BsStep {
  lo: number;
  mid: number;
  hi: number;
  hours: number;
  ok: boolean;
  action: string;
}

const KOKO_PILES = [3, 6, 7, 11];
const KOKO_H = 8;

function computeKokoSteps(): BsStep[] {
  const steps: BsStep[] = [];
  let lo = 1;
  let hi = 11;
  while (lo < hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    const hours = KOKO_PILES.reduce((acc, p) => acc + Math.floor((p + mid - 1) / mid), 0);
    const ok = hours <= KOKO_H;
    steps.push({
      lo,
      mid,
      hi,
      hours,
      ok,
      action: ok ? `ok(${mid}) True → hi = ${mid}` : `ok(${mid}) False → lo = ${mid + 1}`,
    });
    if (ok) hi = mid;
    else lo = mid + 1;
  }
  return steps;
}

const KOKO_STEPS = computeKokoSteps();

function BinarySearchDiagram() {
  const [stepIdx, setStepIdx] = useState(0);
  const step = KOKO_STEPS[stepIdx]!;
  const values = Array.from({ length: 11 }, (_, i) => i + 1);
  const done = stepIdx === KOKO_STEPS.length - 1;

  return (
    <div className="my-6 rounded-xl border border-line bg-surface-elevated p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-medium text-ink-subtle">Interactive stepper</p>
          <h3 className="text-sm font-semibold text-ink">
            First True search: piles [3, 6, 7, 11], h = 8
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStepIdx(0)}
            className="inline-flex items-center gap-1 rounded-md border border-line bg-surface px-2.5 py-1 text-xs text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
          <button
            type="button"
            disabled={done}
            onClick={() => setStepIdx((s) => Math.min(KOKO_STEPS.length - 1, s + 1))}
            className="inline-flex items-center gap-1 rounded-md bg-ink px-2.5 py-1 text-xs font-medium text-canvas disabled:opacity-40"
          >
            Step {stepIdx + 1}/{KOKO_STEPS.length}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-11">
        {values.map((k) => {
          const hrs = KOKO_PILES.reduce((acc, p) => acc + Math.floor((p + k - 1) / k), 0);
          const ok = hrs <= KOKO_H;
          const inWindow = k >= step.lo && k <= step.hi;
          const isMid = k === step.mid;
          return (
            <div
              key={k}
              className={`flex flex-col items-center rounded-lg border px-1 py-2 font-mono transition ${
                isMid
                  ? 'border-ink bg-ink text-canvas'
                  : inWindow
                    ? 'border-line-strong bg-surface text-ink'
                    : 'border-line bg-surface text-ink-subtle opacity-35'
              }`}
            >
              <span className="text-xs font-semibold">{k}</span>
              <span className="text-[10px] opacity-80">{ok ? 'T' : 'F'}</span>
              <span className="text-[9px] opacity-60">
                {k === step.lo && k === step.hi
                  ? 'ans'
                  : k === step.lo
                    ? 'lo'
                    : k === step.hi
                      ? 'hi'
                      : isMid
                        ? 'mid'
                        : `${hrs}h`}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-ink-muted">
        <span>
          [{step.lo}, {step.hi}] · mid {step.mid} ({step.hours}h)
        </span>
        <span className="font-medium text-ink">
          {step.action}
          {done ? ' → k = 4' : ''}
        </span>
      </div>
    </div>
  );
}
