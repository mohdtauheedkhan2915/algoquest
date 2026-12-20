import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { GotchaItem } from '../types/content';

interface PythonGotchasCardProps {
  gotchas: GotchaItem[];
  featuredIds?: string[];
  compact?: boolean;
}

export function PythonGotchasCard({ gotchas, featuredIds = [], compact = false }: PythonGotchasCardProps) {
  const [selectedId, setSelectedId] = useState<string>(featuredIds[0] ?? gotchas[0]?.id ?? '');
  const [copied, setCopied] = useState(false);

  const active = gotchas.find((g) => g.id === selectedId) ?? gotchas[0];
  if (!active) return null;

  const copyFix = async () => {
    try {
      await navigator.clipboard.writeText(active.fix);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      // ignore
    }
  };

  return (
    <section className="rounded-xl border border-line bg-surface p-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-ink">Python DSA Gotchas</h2>
        <span className="font-mono text-xs text-ink-subtle">{gotchas.length} traps</span>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {gotchas.map((g) => {
          const isSelected = g.id === active.id;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedId(g.id)}
              className={`rounded-md border px-2.5 py-1 text-xs transition ${
                isSelected
                  ? 'border-ink bg-ink font-medium text-canvas'
                  : 'border-line bg-surface-elevated text-ink-muted hover:text-ink'
              }`}
            >
              {g.title}
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        <p className="text-sm leading-relaxed text-ink-muted">{active.summary}</p>

        <div className={`grid gap-3 ${compact ? '' : 'md:grid-cols-2'}`}>
          <div className="overflow-hidden rounded-lg border border-line">
            <div className="border-b border-line bg-surface-elevated px-3 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-400">
              Avoid
            </div>
            <pre className="code-block overflow-x-auto p-3 text-xs leading-relaxed">
              <code>{active.trap}</code>
            </pre>
          </div>

          <div className="overflow-hidden rounded-lg border border-line">
            <div className="flex items-center justify-between border-b border-line bg-surface-elevated px-3 py-1.5">
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                Use instead
              </span>
              <button
                type="button"
                onClick={copyFix}
                className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink"
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="code-block overflow-x-auto p-3 text-xs leading-relaxed">
              <code>{active.fix}</code>
            </pre>
          </div>
        </div>

        <p className="text-xs text-ink-subtle">
          <span className="font-medium text-ink">Rule of thumb:</span> {active.ruleOfThumb}
        </p>
      </div>
    </section>
  );
}
