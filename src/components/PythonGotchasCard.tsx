import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { GotchaItem } from '../types/content';
import { PythonCode } from './PythonCode';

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
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
          <h2 className="text-sm font-semibold text-ink">Python DSA Gotchas</h2>
        </div>
        <span className="rounded-full bg-rose-50 px-2 py-0.5 font-mono text-[11px] font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
          {gotchas.length} traps
        </span>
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
                  ? 'border-brand bg-brand font-medium text-white dark:text-black'
                  : 'border-line bg-surface-elevated text-ink-muted hover:border-line-strong hover:text-ink'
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
          <div className="overflow-hidden rounded-lg border border-rose-200 dark:border-rose-900">
            <div className="border-b border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 dark:border-rose-900 dark:bg-rose-950/45 dark:text-rose-300">
              Avoid
            </div>
            <pre className="code-block overflow-x-auto p-3 text-xs leading-relaxed">
              <PythonCode code={active.trap} />
            </pre>
          </div>

          <div className="overflow-hidden rounded-lg border border-teal-200 dark:border-teal-900">
            <div className="flex items-center justify-between border-b border-teal-200 bg-teal-50 px-3 py-1.5 dark:border-teal-900 dark:bg-teal-950/45">
              <span className="text-xs font-semibold text-teal-800 dark:text-teal-300">
                Use instead
              </span>
              <button
                type="button"
                onClick={copyFix}
                className="inline-flex items-center gap-1 text-xs text-teal-700 hover:underline dark:text-teal-300"
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre className="code-block overflow-x-auto p-3 text-xs leading-relaxed">
              <PythonCode code={active.fix} />
            </pre>
          </div>
        </div>

        <p className="rounded-lg border border-brand-line bg-brand-soft px-3 py-2 text-xs text-ink-muted">
          <span className="font-semibold text-brand">Rule of thumb:</span> {active.ruleOfThumb}
        </p>
      </div>
    </section>
  );
}
