import { useState } from 'react';
import { AlertTriangle, Check, Copy, ShieldAlert } from 'lucide-react';
import type { GotchaItem } from '../types/content';

interface PythonGotchasCardProps {
  gotchas: GotchaItem[];
  featuredIds?: string[];
  compact?: boolean;
}

export function PythonGotchasCard({ gotchas, featuredIds = [], compact = false }: PythonGotchasCardProps) {
  const [selectedId, setSelectedId] = useState<string>(featuredIds[0] ?? gotchas[0]?.id ?? '');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const active = gotchas.find((g) => g.id === selectedId) ?? gotchas[0];
  if (!active) return null;

  const copySnippet = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1400);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  return (
    <section className="rounded-2xl border border-rose-500/25 bg-surface p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-500">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-ink sm:text-base">
              Python DSA Gotchas
            </h2>
            <p className="text-xs text-ink-muted">
              The {gotchas.length} silent traps that turn optimal Python 3 solutions into TLE, WA, or RecursionError.
            </p>
          </div>
        </div>
        <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-rose-400">
          {gotchas.length} core traps
        </span>
      </div>

      {/* Selector pills */}
      <div className="mb-4 flex flex-wrap gap-1.5">
        {gotchas.map((g) => {
          const isSelected = g.id === active.id;
          const isFeatured = featuredIds.includes(g.id);
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedId(g.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition ${
                isSelected
                  ? 'border-rose-500/50 bg-rose-500/15 text-ink'
                  : 'border-line bg-surface-elevated text-ink-muted hover:border-line-strong hover:text-ink'
              }`}
            >
              {isFeatured && (
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400" title="Key for this level" />
              )}
              <span>{g.title}</span>
            </button>
          );
        })}
      </div>

      {/* Active gotcha detail */}
      <div className="space-y-3 rounded-xl border border-line bg-surface-elevated p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-rose-400">
              {active.category}
            </span>
            {featuredIds.includes(active.id) && (
              <span className="rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-amber-400">
                Key here
              </span>
            )}
          </div>
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
              active.severity === 'critical'
                ? 'bg-rose-500/15 text-rose-400'
                : 'bg-amber-500/15 text-amber-400'
            }`}
          >
            {active.severity}
          </span>
        </div>

        <p className="text-sm leading-relaxed text-ink-muted">{active.summary}</p>

        <div className={`grid gap-3 ${compact ? '' : 'md:grid-cols-2'}`}>
          {/* Trap */}
          <div className="overflow-hidden rounded-xl border border-rose-500/25">
            <div className="flex items-center justify-between border-b border-rose-500/20 bg-rose-500/10 px-3 py-1.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-rose-400">
                <AlertTriangle className="h-3.5 w-3.5" /> Trap
              </span>
            </div>
            <pre className="code-block overflow-x-auto p-3 text-xs leading-relaxed">
              <code>{active.trap}</code>
            </pre>
          </div>

          {/* Fix */}
          <div className="overflow-hidden rounded-xl border border-emerald-500/25">
            <div className="flex items-center justify-between border-b border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-500">
                <Check className="h-3.5 w-3.5" /> Idiomatic Fix
              </span>
              <button
                type="button"
                onClick={() => copySnippet(active.fix, `${active.id}-fix`)}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-ink-muted hover:text-ink"
              >
                {copiedKey === `${active.id}-fix` ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-500" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" /> Copy
                  </>
                )}
              </button>
            </div>
            <pre className="code-block overflow-x-auto p-3 text-xs leading-relaxed">
              <code>{active.fix}</code>
            </pre>
          </div>
        </div>

        <p className="rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink-muted">
          <strong className="text-ink">Rule of thumb:</strong> {active.ruleOfThumb}
        </p>
      </div>
    </section>
  );
}
