import { useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { allProblems, manifest, publishedLevels } from '../../lib/content';
import { addDays, RATING_META, RATING_ORDER } from '../../lib/sm2';
import { exportStateAsJson, validateAndMigrateState } from '../../lib/storage';
import type { LoadedProblem } from '../../types/content';
import type { ProgressStateV1 } from '../../types/progress';
import { ProgressStrip } from '../ProgressStrip';

interface ProgressBackupProps {
  state: ProgressStateV1;
  todayKey: string;
  onImportState: (next: ProgressStateV1) => void;
  onResetState: () => void;
  onOpenProblem: (problem: LoadedProblem) => void;
}

const RATING_BAR_COLORS = {
  solved_alone: 'bg-teal-600 dark:bg-teal-400',
  solved_hint: 'bg-amber-500 dark:bg-amber-400',
  read_editorial: 'bg-purple-600 dark:bg-purple-400',
  revisit_later: 'bg-rose-600 dark:bg-rose-400',
} as const;

export function ProgressBackup({
  state,
  todayKey,
  onImportState,
  onResetState,
  onOpenProblem,
}: ProgressBackupProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const entries = Object.values(state.problems);

  const countsByRating = {
    solved_alone: entries.filter((e) => e.rating === 'solved_alone').length,
    solved_hint: entries.filter((e) => e.rating === 'solved_hint').length,
    read_editorial: entries.filter((e) => e.rating === 'read_editorial').length,
    revisit_later: entries.filter((e) => e.rating === 'revisit_later').length,
  };

  const masteredCount = countsByRating.solved_alone + countsByRating.solved_hint;
  const activePathTotal = allProblems.filter((p) =>
    state.preferences.pathMode === 'core' ? p.path === 'core' : true
  ).length;
  const dueToday = entries.filter((e) => e.dueAt <= todayKey).length;
  const bossesCleared = publishedLevels.filter((lvl) => {
    const bp = state.problems[lvl.bossProblemId];
    return bp && RATING_META[bp.rating].clearsBossGate;
  }).length;

  const forecast = Array.from({ length: 22 }, (_, offset) => {
    const dayKey = addDays(todayKey, offset);
    const count =
      offset === 0 ? dueToday : entries.filter((e) => e.dueAt === dayKey).length;
    return { dayKey, label: offset === 0 ? 'Now' : `+${offset}d`, count };
  });
  const maxForecast = Math.max(1, ...forecast.map((f) => f.count));

  const handleImportFile = async (file: File) => {
    setFeedback(null);
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const res = validateAndMigrateState(parsed);
      if (!res.ok) {
        setFeedback({ ok: false, msg: res.error });
        return;
      }
      onImportState(res.state);
      setFeedback({ ok: true, msg: `Imported ${Object.keys(res.state.problems).length} record(s).` });
    } catch {
      setFeedback({ ok: false, msg: 'Could not parse JSON file.' });
    }
  };

  return (
    <div className="animate-fade-up mx-auto max-w-4xl space-y-7">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-ink">Progress & Backup</h1>
          <p className="text-sm text-ink-muted">
            Local-only storage (schema v{state.schemaVersion}). Export JSON anytime to back up or switch devices.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => exportStateAsJson(state)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-hover dark:text-black"
          >
            <Download className="h-3.5 w-3.5" /> Export JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface-elevated px-3.5 py-2 text-xs font-medium text-ink transition hover:bg-surface-muted"
          >
            <Upload className="h-3.5 w-3.5" /> Import JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void handleImportFile(file);
              e.target.value = '';
            }}
          />
        </div>
      </header>

      {feedback && (
        <p
          className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${
            feedback.ok
              ? 'border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-300'
              : 'border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300'
          }`}
        >
          {feedback.msg}
        </p>
      )}

      <ProgressStrip progressMap={state.problems} pathMode={state.preferences.pathMode} />

      {/* Simple Summary Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="text-xs text-ink-subtle">Mastered</p>
          <p className="mt-1 font-mono text-xl font-bold text-teal-ink">
            {masteredCount}/{activePathTotal}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="text-xs text-ink-subtle">Boss Fights</p>
          <p className="mt-1 font-mono text-xl font-bold text-amber-700 dark:text-amber-300">
            {bossesCleared}/{publishedLevels.length}
          </p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="text-xs text-ink-subtle">Rated</p>
          <p className="mt-1 font-mono text-xl font-bold text-brand">{entries.length}</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="text-xs text-ink-subtle">Due today</p>
          <p className="mt-1 font-mono text-xl font-bold text-rose-600 dark:text-rose-400">
            {dueToday}
          </p>
        </div>
      </div>

      {/* Breakdown + Forecast (equal flex-matched heights) */}
      <div className="grid items-stretch gap-5 md:grid-cols-2">
        <section className="flex flex-col gap-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            By rating ({manifest.targets.coreProblems} Core / {manifest.targets.fullProblems} Full roadmap)
          </h2>
          <div className="flex flex-1 flex-col justify-center space-y-3.5 rounded-xl border border-line bg-surface p-5">
            {RATING_ORDER.map((id) => {
              const meta = RATING_META[id];
              const count = countsByRating[id];
              const pct = entries.length > 0 ? Math.round((count / entries.length) * 100) : 0;
              return (
                <div key={id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-ink">{meta.label}</span>
                    <span className="font-mono text-ink-subtle">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${RATING_BAR_COLORS[id]}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              21-day review schedule
            </h2>
            <span className="font-mono text-[11px] text-ink-subtle">Today → +21d</span>
          </div>
          <div className="flex min-h-[168px] flex-1 items-end gap-1 rounded-xl border border-line bg-surface p-4">
            {forecast.map((f, idx) => {
              const hPct = f.count > 0 ? Math.max(20, Math.round((f.count / maxForecast) * 100)) : 5;
              const showLabel = idx === 0 || idx === 5 || idx === 14 || idx === 21;
              return (
                <div key={f.dayKey} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                  <div
                    className={`w-full rounded-t-sm ${
                      idx === 0 && f.count > 0
                        ? 'bg-rose-500'
                        : f.count > 0
                          ? 'bg-brand'
                          : 'bg-surface-muted'
                    }`}
                    style={{ height: `${hPct}%` }}
                    title={`${f.dayKey} (${f.label}): ${f.count}`}
                  />
                  <span className="h-3 whitespace-nowrap font-mono text-[9px] text-ink-subtle">
                    {showLabel ? f.label : ''}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Upcoming Reviews List */}
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          Upcoming reviews
        </h2>
        {entries.length === 0 ? (
          <p className="rounded-xl border border-line bg-surface-elevated px-5 py-4 text-sm text-ink-muted">
            No problems rated yet.
          </p>
        ) : (
          <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {[...entries]
              .sort((a, b) => a.dueAt.localeCompare(b.dueAt))
              .slice(0, 12)
              .map((entry) => {
                const prob = allProblems.find((p) => p.id === entry.problemId);
                if (!prob) return null;
                return (
                  <button
                    key={entry.problemId}
                    type="button"
                    onClick={() => onOpenProblem(prob)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-3 text-left text-xs transition hover:bg-surface-elevated"
                  >
                    <span className="truncate font-medium text-ink">{prob.title}</span>
                    <span className="flex shrink-0 items-center gap-2 font-mono text-ink-subtle">
                      <span
                        className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${RATING_META[entry.rating].badgeClass}`}
                      >
                        {RATING_META[entry.rating].shortLabel}
                      </span>
                      {entry.dueAt}
                    </span>
                  </button>
                );
              })}
          </div>
        )}
      </section>

      {/* Quiet Reset */}
      <div className="flex items-center justify-between border-t border-line pt-6 text-xs text-ink-subtle">
        <span>No account, analytics, or server storage.</span>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="text-ink-muted underline underline-offset-4 hover:text-rose-600 dark:hover:text-rose-400"
          >
            Reset local data
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setConfirmReset(false)} className="hover:text-ink">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onResetState();
                setConfirmReset(false);
                setFeedback({ ok: true, msg: 'Local progress reset.' });
              }}
              className="font-semibold text-rose-600 dark:text-rose-400"
            >
              Confirm reset
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
