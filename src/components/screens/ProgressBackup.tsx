import { useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { allProblems, levelBySlug } from '../../lib/content';
import { RATING_META, RATING_ORDER } from '../../lib/sm2';
import { exportStateAsJson, validateAndMigrateState } from '../../lib/storage';
import { getRatingDotClass } from '../../lib/styles';
import type { LoadedProblem } from '../../types/content';
import type { ProgressStateV1 } from '../../types/progress';

interface ProgressBackupProps {
  state: ProgressStateV1;
  todayKey: string;
  onImportState: (next: ProgressStateV1) => void;
  onResetState: () => void;
  onOpenProblem: (problem: LoadedProblem) => void;
}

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
  const conceptEntries = Object.values(state.concepts);
  const activePathTotal = allProblems.filter((p) =>
    state.preferences.pathMode === 'core' ? p.path === 'core' : true
  ).length;
  const counts = {
    solved_alone: entries.filter((e) => e.rating === 'solved_alone').length,
    solved_hint: entries.filter((e) => e.rating === 'solved_hint').length,
    read_editorial: entries.filter((e) => e.rating === 'read_editorial').length,
    revisit_later: entries.filter((e) => e.rating === 'revisit_later').length,
  };
  const masteredCount = counts.solved_alone + counts.solved_hint;
  const dueProblemsToday = entries.filter((e) => e.dueAt <= todayKey).length;
  const dueConceptsToday = conceptEntries.filter((e) => e.dueAt <= todayKey).length;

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
    <div className="animate-fade-up mx-auto max-w-2xl space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Backup &amp; Progress</h1>
          <p className="mt-0.5 text-sm text-ink-muted">
            Saved locally in your browser. No account required.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => exportStateAsJson(state)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-hover dark:text-black"
          >
            <Download className="h-3.5 w-3.5" /> Export
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-ink transition hover:bg-surface-elevated"
          >
            <Upload className="h-3.5 w-3.5" /> Import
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
          className={`text-xs font-medium ${
            feedback.ok ? 'text-teal-ink' : 'text-rose-600 dark:text-rose-400'
          }`}
        >
          {feedback.msg}
        </p>
      )}

      <section className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
          <span className="font-semibold text-ink">
            {masteredCount} / {activePathTotal} mastered
          </span>
          <span className="font-mono text-xs text-ink-muted">
            {dueProblemsToday} problem{dueProblemsToday === 1 ? '' : 's'}
            {conceptEntries.length > 0
              ? ` · ${dueConceptsToday} concept${dueConceptsToday === 1 ? '' : 's'}`
              : ''}{' '}
            due today
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 rounded-xl border border-line p-4 sm:grid-cols-4">
          {RATING_ORDER.map((id) => (
            <div key={id} className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                <span className={`h-2 w-2 rounded-full ${getRatingDotClass(id)}`} />
                {RATING_META[id].shortLabel}
              </div>
              <p className="font-mono text-xl font-bold text-ink">{counts[id]}</p>
            </div>
          ))}
        </div>
      </section>

      {(entries.length > 0 || conceptEntries.length > 0) && (
        <section className="space-y-2">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            Upcoming reviews
          </h2>
          <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {[
              ...entries.map((entry) => ({
                kind: 'problem' as const,
                key: `p-${entry.problemId}`,
                id: entry.problemId,
                dueAt: entry.dueAt,
              })),
              ...conceptEntries.map((entry) => ({
                kind: 'concept' as const,
                key: `c-${entry.levelSlug}`,
                id: entry.levelSlug,
                dueAt: entry.dueAt,
              })),
            ]
              .sort((a, b) => a.dueAt.localeCompare(b.dueAt))
              .slice(0, 12)
              .map((item) => {
                if (item.kind === 'concept') {
                  const lvl = levelBySlug.get(item.id);
                  if (!lvl) return null;
                  return (
                    <div
                      key={item.key}
                      className="flex w-full items-center justify-between gap-4 px-4 py-2.5 text-left text-sm"
                    >
                      <span className="truncate text-ink">
                        {lvl.dailyConcept.title}
                        <span className="ml-2 text-xs text-ink-subtle">Concept</span>
                      </span>
                      <span className="shrink-0 font-mono text-xs text-ink-subtle">
                        {item.dueAt}
                      </span>
                    </div>
                  );
                }
                const prob = allProblems.find((p) => p.id === item.id);
                if (!prob) return null;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onOpenProblem(prob)}
                    className="flex w-full items-center justify-between gap-4 px-4 py-2.5 text-left text-sm transition hover:bg-surface-elevated"
                  >
                    <span className="truncate text-ink">{prob.title}</span>
                    <span className="shrink-0 font-mono text-xs text-ink-subtle">
                      {item.dueAt}
                    </span>
                  </button>
                );
              })}
          </div>
        </section>
      )}

      <div className="flex items-center justify-end border-t border-line pt-5 text-xs text-ink-subtle">
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="hover:text-rose-600 dark:hover:text-rose-400"
          >
            Reset local data
          </button>
        ) : (
          <span className="flex items-center gap-3">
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
          </span>
        )}
      </div>
    </div>
  );
}
