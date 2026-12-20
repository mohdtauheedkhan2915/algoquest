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
    { n: 'N ≤ 20', target: 'O(2ⁿ)', note: 'Backtracking / subsets', color: 'border-rose-500/30 bg-rose-500/10 text-rose-300' },
    { n: 'N ≤ 300', target: 'O(N³)', note: '3 nested loops / Floyd', color: 'border-amber-500/30 bg-amber-500/10 text-amber-300' },
    { n: 'N ≤ 5×10³', target: 'O(N²)', note: 'Pairs / simple 2D DP', color: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300' },
    { n: 'N ≤ 10⁵', target: 'O(N log N) or O(N)', note: 'Sorting, hashing, BS', color: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' },
    { n: 'N ≤ 10⁹+', target: 'O(log N) or O(1)', note: 'Math / BS on answer', color: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300' },
  ];

  return (
    <div className="my-6 rounded-2xl border border-line bg-surface-elevated p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-500">
            Visual Mental Model
          </p>
          <h3 className="text-base font-semibold text-ink">
            Deterministic Pipeline & Python 3 Constraint Budget (~10⁷ ops/sec)
          </h3>
        </div>
      </div>

      {/* 4-step pipeline */}
      <div className="mb-5 grid gap-2 sm:grid-cols-4">
        {[
          { step: '01', label: 'Parse', sub: 'Fast stdin / types' },
          { step: '02', label: 'Invariant', sub: 'What stays true?' },
          { step: '03', label: 'Edges', sub: '0, 1, ties, huge N' },
          { step: '04', label: 'Emit', sub: 'Exact format & //' },
        ].map((item, idx) => (
          <div
            key={item.step}
            className="relative flex items-center gap-3 rounded-xl border border-line bg-surface px-3.5 py-3"
          >
            <span className="font-mono text-xs font-bold text-emerald-500">{item.step}</span>
            <div>
              <p className="text-sm font-semibold text-ink">{item.label}</p>
              <p className="text-xs text-ink-muted">{item.sub}</p>
            </div>
            {idx < 3 && (
              <ChevronRight className="ml-auto hidden h-4 w-4 text-ink-subtle sm:block" />
            )}
          </div>
        ))}
      </div>

      {/* Constraint ruler */}
      <div className="grid gap-2 md:grid-cols-5">
        {tiers.map((tier) => (
          <div
            key={tier.n}
            className={`rounded-xl border px-3 py-2.5 text-center ${tier.color}`}
          >
            <p className="font-mono text-xs font-semibold text-ink">{tier.n}</p>
            <p className="mt-1 font-mono text-sm font-bold">{tier.target}</p>
            <p className="mt-0.5 text-[11px] text-ink-muted">{tier.note}</p>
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
    <div className="my-6 rounded-2xl border border-line bg-surface-elevated p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-400">
            Interactive Mental Model
          </p>
          <h3 className="text-base font-semibold text-ink">
            1-Indexed Prefix Array — Click any two cells to query sum(l..r) in O(1)
          </h3>
        </div>
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 font-mono text-xs text-emerald-500">
          pref[{r + 1}] - pref[{l}] = {pref[r + 1]} - {pref[l]} ={' '}
          <strong className="text-ink">{sumVal}</strong>
        </div>
      </div>

      <div className="space-y-4 overflow-x-auto pb-1">
        {/* nums row */}
        <div className="flex min-w-[440px] items-center gap-2">
          <span className="w-16 font-mono text-xs font-semibold text-ink-muted">nums</span>
          <div className="w-12 text-center font-mono text-[11px] text-ink-subtle">—</div>
          {nums.map((val, i) => {
            const active = i >= l && i <= r;
            return (
              <button
                key={i}
                type="button"
                onClick={() => handlePick(i)}
                className={`flex h-12 w-12 flex-col items-center justify-center rounded-xl border font-mono transition ${
                  active
                    ? 'border-emerald-500 bg-emerald-500/15 text-ink shadow-sm'
                    : 'border-line bg-surface text-ink-muted hover:border-line-strong'
                }`}
              >
                <span className="text-sm font-bold">{val}</span>
                <span className="text-[10px] text-ink-subtle">i={i}</span>
              </button>
            );
          })}
        </div>

        {/* pref row */}
        <div className="flex min-w-[440px] items-center gap-2">
          <span className="w-16 font-mono text-xs font-semibold text-indigo-400">pref</span>
          {pref.map((val, i) => {
            const isLeft = i === l;
            const isRight = i === r + 1;
            return (
              <div
                key={i}
                className={`flex h-12 w-12 flex-col items-center justify-center rounded-xl border font-mono ${
                  isRight
                    ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400'
                    : isLeft
                      ? 'border-rose-500 bg-rose-500/20 text-rose-400'
                      : 'border-line bg-surface text-ink-muted'
                }`}
              >
                <span className="text-sm font-bold">{val}</span>
                <span className="text-[10px] text-ink-subtle">p[{i}]</span>
              </div>
            );
          })}
        </div>
      </div>

      <p className="mt-3 text-xs text-ink-muted">
        Legend: <span className="font-mono text-emerald-500">+pref[{r + 1}]</span> includes everything through{' '}
        <span className="font-mono text-ink">i={r}</span>; subtracting{' '}
        <span className="font-mono text-rose-400">−pref[{l}]</span> cancels indices{' '}
        <span className="font-mono text-ink">0..{l - 1}</span> (empty when <span className="font-mono">l=0</span>!).
      </p>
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
      action: ok ? `ok(${mid}) is True → hi = ${mid}` : `ok(${mid}) is False → lo = ${mid + 1}`,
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
    <div className="my-6 rounded-2xl border border-line bg-surface-elevated p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-400">
            Interactive First-True Stepper
          </p>
          <h3 className="text-base font-semibold text-ink">
            BS on Answer: Koko piles [3, 6, 7, 11], h = 8 → ok(k): finish ≤ 8h
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStepIdx(0)}
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
          <button
            type="button"
            disabled={done}
            onClick={() => setStepIdx((s) => Math.min(KOKO_STEPS.length - 1, s + 1))}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-45"
          >
            Step {stepIdx + 1}/{KOKO_STEPS.length} <ChevronRight className="h-3.5 w-3.5" />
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
              className={`flex flex-col items-center rounded-xl border px-1.5 py-2 font-mono transition ${
                isMid
                  ? 'scale-105 border-amber-400 bg-amber-500/20 text-ink ring-2 ring-amber-400/40'
                  : inWindow
                    ? ok
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-400'
                    : 'border-line bg-surface text-ink-subtle opacity-40'
              }`}
            >
              <span className="text-xs font-bold">k={k}</span>
              <span className="mt-0.5 text-[10px] font-semibold">{ok ? 'T' : 'F'}</span>
              <span className="mt-0.5 text-[9px] text-ink-subtle">
                {k === step.lo && k === step.hi
                  ? 'L=H'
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

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface px-3.5 py-2.5 font-mono text-xs">
        <span className="text-ink-muted">
          window: <strong className="text-ink">[{step.lo}, {step.hi}]</strong> · mid ={' '}
          <strong className="text-amber-400">{step.mid}</strong> · hours ={' '}
          <strong className="text-ink">{step.hours}h</strong>
        </span>
        <span className={step.ok ? 'font-semibold text-emerald-500' : 'font-semibold text-rose-400'}>
          {step.action}
          {done ? ' → Converged at k = 4!' : ''}
        </span>
      </div>
    </div>
  );
}
