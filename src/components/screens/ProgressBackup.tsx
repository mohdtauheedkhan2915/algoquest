import { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  RotateCcw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { allProblems, manifest, publishedLevels } from '../../lib/content';
import { addDays, RATING_META, RATING_ORDER, toLocalDateKey } from '../../lib/sm2';
import { computeStreak, exportStateAsJson, validateAndMigrateState } from '../../lib/storage';
import type { LoadedProblem } from '../../types/content';
import type { ProgressStateV1 } from '../../types/progress';

interface ProgressBackupProps {
  state: ProgressStateV1;
  onImportState: (next: ProgressStateV1) => void;
  onResetState: () => void;
  onOpenProblem: (problem: LoadedProblem) => void;
}

export function ProgressBackup({
  state,
  onImportState,
  onResetState,
  onOpenProblem,
}: ProgressBackupProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importFeedback, setImportFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const todayKey = toLocalDateKey();
  const streak = computeStreak(state.activityByDate, todayKey);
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
  const bossesCleared = publishedLevels.filter((lvl) => {
    const bp = state.problems[lvl.bossProblemId];
    return bp && RATING_META[bp.rating].clearsBossGate;
  }).length;

  // 21-day SM-2 review forecast (covers initial 14d & 21d Solved Alone intervals)
  const forecast = Array.from({ length: 22 }, (_, offset) => {
    const dayKey = addDays(todayKey, offset);
    const count =
      offset === 0
        ? entries.filter((e) => e.dueAt <= todayKey).length
        : entries.filter((e) => e.dueAt === dayKey).length;
    return { dayKey, offset, label: offset === 0 ? 'Now' : `+${offset}d`, count };
  });
  const maxForecast = Math.max(1, ...forecast.map((f) => f.count));

  // Last 28 days activity heatmap
  const heatmapDays = Array.from({ length: 28 }, (_, i) => {
    const dayKey = addDays(todayKey, i - 27);
    return { dayKey, count: state.activityByDate[dayKey] ?? 0 };
  });

  const handleImportFile = async (file: File) => {
    setImportFeedback(null);
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const res = validateAndMigrateState(parsed);
      if (!res.ok) {
        setImportFeedback({ ok: false, msg: res.error });
        return;
      }
      onImportState(res.state);
      setImportFeedback({
        ok: true,
        msg: `Restored ${Object.keys(res.state.problems).length} problem record(s) and ${res.state.xp} XP.`,
      });
    } catch {
      setImportFeedback({ ok: false, msg: 'Could not parse JSON file.' });
    }
  };

  return (
    <div className="animate-fade-up space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-line bg-surface p-6 sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-500">
            Local-First Storage · schemaVersion {state.schemaVersion}
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink">
            Progress & Backup
          </h1>
          <p className="max-w-2xl text-sm text-ink-muted">
            Zero cloud accounts, zero trackers. All mastery history lives in your browser's versioned{' '}
            <code className="rounded bg-surface-muted px-1.5 py-0.5 font-mono text-xs text-ink">
              localStorage
            </code>
            —export a JSON snapshot anytime to move devices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportStateAsJson(state)}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-500"
          >
            <Download className="h-4 w-4" /> Export JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-xl border border-line-strong bg-surface-elevated px-4 py-2.5 text-xs font-semibold text-ink transition hover:border-indigo-500/50"
          >
            <Upload className="h-4 w-4" /> Import JSON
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
      </div>

      {importFeedback && (
        <div
          className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs font-medium ${
            importFeedback.ok
              ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-500'
              : 'border-rose-500/35 bg-rose-500/10 text-rose-400'
          }`}
        >
          {importFeedback.ok ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          )}
          <span>{importFeedback.msg}</span>
        </div>
      )}

      {/* Top KPI Grid */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="text-xs text-ink-subtle">Mastery (Live Vertical Slice)</p>
          <p className="mt-1 font-mono text-2xl font-extrabold text-emerald-500">
            {masteredCount} / {activePathTotal}
          </p>
          <p className="mt-1 text-[11px] text-ink-muted">
            Full roadmap: {manifest.targets.coreProblems} Core · {manifest.targets.fullProblems} Full
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="text-xs text-ink-subtle">Boss Fights Cleared</p>
          <p className="mt-1 font-mono text-2xl font-extrabold text-amber-400">
            {bossesCleared} / {publishedLevels.length}
          </p>
          <p className="mt-1 text-[11px] text-ink-muted">
            Unlocks downstream DAG levels
          </p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="text-xs text-ink-subtle">Experience & Streak</p>
          <p className="mt-1 font-mono text-2xl font-extrabold text-indigo-400">
            {state.xp} XP
          </p>
          <p className="mt-1 text-[11px] text-ink-muted">{streak}-day active streak</p>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5">
          <p className="text-xs text-ink-subtle">Total Rated Problems</p>
          <p className="mt-1 font-mono text-2xl font-extrabold text-ink">{entries.length}</p>
          <p className="mt-1 text-[11px] text-ink-muted">
            Last saved {new Date(state.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>
      </div>

      {/* Breakdown + Forecast */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* 4-State Mastery Breakdown */}
        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wider text-ink-muted">
            4-State Mastery Breakdown
          </h2>
          <div className="space-y-3">
            {RATING_ORDER.map((id) => {
              const meta = RATING_META[id];
              const count = countsByRating[id];
              const pct = entries.length > 0 ? Math.round((count / entries.length) * 100) : 0;
              return (
                <div key={id} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink">{meta.label}</span>
                    <span className="font-mono text-ink-muted">
                      {count} ({pct}%) · {meta.creditLabel}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        id === 'solved_alone'
                          ? 'bg-emerald-500'
                          : id === 'solved_hint'
                            ? 'bg-amber-500'
                            : id === 'read_editorial'
                              ? 'bg-indigo-500'
                              : 'bg-rose-500'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 21-day SM-2 Review Forecast */}
        <section className="rounded-2xl border border-line bg-surface p-5">
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">
              21-Day SM-2 Review Forecast
            </h2>
            <span className="font-mono text-[10px] text-ink-subtle">Today → +21d</span>
          </div>
          <div className="flex h-36 items-end gap-1">
            {forecast.map((f, idx) => {
              const hPct = f.count > 0 ? Math.max(16, Math.round((f.count / maxForecast) * 100)) : 4;
              const showLabel = idx === 0 || idx === 5 || idx === 14 || idx === 21;
              return (
                <div key={f.dayKey} className="relative flex flex-1 flex-col items-center gap-1">
                  <span className="font-mono text-[10px] text-ink-subtle">
                    {f.count > 0 ? f.count : ''}
                  </span>
                  <div
                    className={`w-full rounded-t-sm transition-all ${
                      idx === 0 && f.count > 0
                        ? 'bg-rose-500'
                        : f.count > 0
                          ? 'bg-emerald-500/85'
                          : 'bg-surface-muted'
                    }`}
                    style={{ height: `${hPct}%` }}
                    title={`${f.dayKey} (${f.label}): ${f.count} review(s)`}
                  />
                  <span className="h-3 whitespace-nowrap font-mono text-[9px] leading-none text-ink-subtle">
                    {showLabel ? f.label : ''}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 28-day Activity Heatmap + Recent History */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-ink-muted">
            Last 28 Days Activity
          </h2>
          <div className="grid grid-cols-7 gap-2">
            {heatmapDays.map((d) => {
              const level =
                d.count === 0
                  ? 'bg-surface-muted'
                  : d.count === 1
                    ? 'bg-emerald-500/35'
                    : d.count <= 3
                      ? 'bg-emerald-500/65'
                      : 'bg-emerald-500';
              return (
                <div
                  key={d.dayKey}
                  title={`${d.dayKey}: ${d.count} rating(s)`}
                  className={`flex h-9 items-center justify-center rounded-lg border border-line/60 font-mono text-[10px] ${level} ${
                    d.count > 0 ? 'text-white font-semibold' : 'text-ink-subtle'
                  }`}
                >
                  {d.dayKey.slice(8)}
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-ink-muted">
            Scheduled Reviews
          </h2>
          {entries.length === 0 ? (
            <p className="text-xs text-ink-muted">
              No reviews scheduled yet. Rate any problem in Today's Quest or Level Guide to populate your SM-2 schedule.
            </p>
          ) : (
            <div className="max-h-56 divide-y divide-line overflow-y-auto">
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
                      className="flex w-full items-center justify-between gap-2 py-2.5 text-left text-xs hover:text-emerald-500"
                    >
                      <span className="truncate font-semibold text-ink">{prob.title}</span>
                      <span className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-ink-subtle">
                        <span className={`rounded border px-1.5 py-0.5 text-[10px] ${RATING_META[entry.rating].badgeClass}`}>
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
      </div>

      {/* Privacy & Reset */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-rose-500/25 bg-surface p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
          <div className="space-y-0.5 text-xs text-ink-muted">
            <p className="font-bold text-ink">100% Free & Local-First Guarantee</p>
            <p>
              Exported JSON backups contain only your local mastery ratings, XP, and preferences. Reset wipes only this browser's `localStorage` key.
            </p>
          </div>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/20"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Local Progress
          </button>
        ) : (
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-xl border border-line px-3 py-2 text-xs font-semibold text-ink-muted"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onResetState();
                setConfirmReset(false);
                setImportFeedback({ ok: true, msg: 'Local progress reset to a fresh slate.' });
              }}
              className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-500"
            >
              Confirm Wipe
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
