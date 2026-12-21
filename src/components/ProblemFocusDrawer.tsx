import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Pause, Play, RotateCcw, X } from 'lucide-react';
import { manifest } from '../lib/content';
import { previewIntervals, RATING_META, RATING_ORDER, toLocalDateKey } from '../lib/sm2';
import { getDifficultyTextClass } from '../lib/styles';
import type { LoadedProblem } from '../types/content';
import type { MasteryRating, ProblemProgress } from '../types/progress';
import { PythonCode } from './PythonCode';

interface ProblemFocusDrawerProps {
  problem: LoadedProblem | null;
  progress: ProblemProgress | undefined;
  todayKey: string;
  selectedLanguage: string;
  onChangeLanguage: (langId: string) => void;
  onClose: () => void;
  onRate: (
    problem: LoadedProblem,
    rating: MasteryRating,
    meta: { hintsRevealed: number; solutionViewed: boolean; tagsRevealed: boolean }
  ) => void;
  onClearRating: (problemId: string) => void;
}

const HINT_STEPS = [
  { key: 'observation', label: 'Hint 1 · Observation' },
  { key: 'pattern', label: 'Hint 2 · Pattern' },
  { key: 'complexity', label: 'Hint 3 · Complexity' },
] as const;

export function ProblemFocusDrawer({
  problem,
  progress,
  todayKey,
  selectedLanguage,
  onChangeLanguage,
  onClose,
  onRate,
  onClearRating,
}: ProblemFocusDrawerProps) {
  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [solutionUnlocked, setSolutionUnlocked] = useState(false);
  const [tagsRevealed, setTagsRevealed] = useState(false);
  const [copiedSol, setCopiedSol] = useState(false);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!problem) return;
    const isSameDay = progress
      ? toLocalDateKey(new Date(progress.lastRatedAt)) === todayKey
      : false;
    setHintsRevealed(isSameDay && progress ? progress.hintsRevealed : 0);
    setSolutionUnlocked(isSameDay && progress ? progress.solutionViewed : false);
    setTagsRevealed(isSameDay && progress ? Boolean(progress.tagsRevealed) : false);
    setCopiedSol(false);
    setConfirmClear(false);
    setTimerRunning(false);
    setTimerSecondsLeft(problem.bossTimeLimitMinutes * 60);
  }, [problem?.id, problem?.bossTimeLimitMinutes]);

  useEffect(() => {
    if (!problem) return;
    openerRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      openerRef.current?.focus?.();
    };
  }, [Boolean(problem)]);

  useEffect(() => {
    if (!timerRunning || timerSecondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setTimerSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, timerSecondsLeft]);

  useEffect(() => {
    if (!problem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [problem, onClose]);

  const intervals = useMemo(() => previewIntervals(progress, todayKey), [progress, todayKey]);

  if (!problem) return null;

  const bossSolved = Boolean(progress && RATING_META[progress.rating].grantsMasteryCredit);
  const hideSpoilers = problem.isBoss && !bossSolved && !tagsRevealed;
  const activeLangSpec =
    manifest.languages.find((l) => l.id === selectedLanguage && problem.solutions[l.id]) ??
    manifest.languages.find((l) => Boolean(problem.solutions[l.id]));
  const activeLangId = activeLangSpec?.id ?? 'python';
  const solutionRef = problem.solutions[activeLangId];
  const solutionSource = problem.solutionSources[activeLangId] ?? '';

  const disclosureMeta = {
    hintsRevealed,
    solutionViewed: solutionUnlocked,
    tagsRevealed,
  };

  const mins = Math.floor(timerSecondsLeft / 60);
  const secs = timerSecondsLeft % 60;
  const timerFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const handleCopySolution = async () => {
    try {
      await navigator.clipboard.writeText(solutionSource);
      setCopiedSol(true);
      window.setTimeout(() => setCopiedSol(false), 1200);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close problem drawer"
        onClick={onClose}
        className="fixed inset-0 bg-black/35 dark:bg-black/75"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="focus-drawer-title"
        className="animate-drawer relative z-10 flex h-full w-full max-w-lg flex-col overflow-hidden border-l border-line bg-surface"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div className="min-w-0 space-y-1">
            <h2 id="focus-drawer-title" className="text-lg font-bold tracking-tight text-ink">
              {problem.title}
            </h2>
            <p className="text-xs text-ink-muted">
              <span className={`font-medium ${getDifficultyTextClass(problem.difficulty)}`}>
                {problem.difficulty === 'Warmup' ? 'Easy' : problem.difficulty}
              </span>
              {' · '}
              {problem.platform}
              {' · '}
              {problem.levelTitle}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-ink-muted hover:bg-surface-muted hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={problem.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-hover dark:text-black"
            >
              Open Problem <ExternalLink className="h-3.5 w-3.5" />
            </a>

            {problem.isBoss && (
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <span className="font-mono tabular-nums">{timerFormatted}</span>
                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  aria-label={timerRunning ? 'Pause timer' : 'Start timer'}
                  className="hover:text-ink"
                >
                  {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerSecondsLeft(problem.bossTimeLimitMinutes * 60);
                  }}
                  aria-label="Reset timer"
                  className="hover:text-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="space-y-1.5 border-t border-line pt-5">
            {hideSpoilers ? (
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span>Pattern hidden for untagged practice.</span>
                <button
                  type="button"
                  onClick={() => setTagsRevealed(true)}
                  className="font-medium text-brand hover:underline"
                >
                  Reveal
                </button>
              </div>
            ) : (
              <>
                <p className="text-sm leading-relaxed text-ink-muted">{problem.whyThisProblem}</p>
                <p className="text-xs text-ink-subtle">{problem.patterns.join(' · ')}</p>
              </>
            )}
          </div>

          {/* Hints */}
          <section className="space-y-2 border-t border-line pt-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              Hints
            </h3>
            <div className="divide-y divide-line overflow-hidden rounded-lg border border-line">
              {HINT_STEPS.map((step, idx) => {
                const isRevealed = idx < hintsRevealed;
                const isNext = idx === hintsRevealed;
                return isRevealed ? (
                  <div key={step.key} className="space-y-1 bg-surface-elevated px-4 py-3">
                    <p className="text-xs font-medium text-ink">{step.label}</p>
                    <p className="text-sm leading-relaxed text-ink-muted">
                      {problem.hints[step.key]}
                    </p>
                  </div>
                ) : (
                  <button
                    key={step.key}
                    type="button"
                    disabled={!isNext}
                    onClick={() => setHintsRevealed(idx + 1)}
                    className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs transition hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span className="text-ink">{step.label}</span>
                    <span className={isNext ? 'font-medium text-brand' : 'text-ink-subtle'}>
                      {isNext ? 'Show' : 'Locked'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Solution */}
          <section className="space-y-2 border-t border-line pt-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                {activeLangSpec?.label ?? 'Python 3'} Solution
              </h3>
              {manifest.languages.length > 1 && (
                <div className="flex gap-2 text-xs">
                  {manifest.languages.map((lang) => (
                    <button
                      key={lang.id}
                      type="button"
                      disabled={!problem.solutions[lang.id]}
                      onClick={() => onChangeLanguage(lang.id)}
                      className={activeLangId === lang.id ? 'font-semibold text-ink' : 'text-ink-subtle'}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {!solutionUnlocked ? (
              <button
                type="button"
                onClick={() => setSolutionUnlocked(true)}
                className="w-full rounded-lg border border-dashed border-line-strong py-3 text-xs font-medium text-ink-muted transition hover:border-brand hover:text-ink"
              >
                Show solution
              </button>
            ) : (
              <div className="overflow-hidden rounded-lg border border-line">
                <div className="flex items-center justify-between border-b border-line bg-surface-elevated px-3.5 py-2 text-xs text-ink-muted">
                  <span className="font-mono">
                    {solutionRef?.time} time · {solutionRef?.space} space
                  </span>
                  <button
                    type="button"
                    onClick={handleCopySolution}
                    className="inline-flex items-center gap-1 hover:text-ink"
                  >
                    {copiedSol ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copiedSol ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="code-block max-h-72 overflow-auto p-4 text-xs leading-relaxed">
                  <PythonCode code={solutionSource} />
                </pre>
                {solutionRef?.note && (
                  <p className="border-t border-line bg-surface-elevated px-3.5 py-2 text-xs text-ink-muted">
                    {solutionRef.note}
                  </p>
                )}
              </div>
            )}
          </section>

          {progress && (
            <div className="flex items-center justify-between border-t border-line pt-4 text-xs text-ink-subtle">
              <span>
                {RATING_META[progress.rating].label} · review {progress.dueAt}
              </span>
              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="hover:text-rose-600 dark:hover:text-rose-400"
                >
                  Clear rating
                </button>
              ) : (
                <span className="flex items-center gap-3">
                  <button type="button" onClick={() => setConfirmClear(false)} className="hover:text-ink">
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClearRating(problem.id);
                      setConfirmClear(false);
                    }}
                    className="font-semibold text-rose-600 dark:text-rose-400"
                  >
                    Confirm
                  </button>
                </span>
              )}
            </div>
          )}
        </div>

        <div className="border-t border-line bg-surface-elevated px-6 py-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {RATING_ORDER.map((ratingId) => {
              const meta = RATING_META[ratingId];
              return (
                <button
                  key={ratingId}
                  type="button"
                  onClick={() => onRate(problem, ratingId, disclosureMeta)}
                  className={`flex flex-col items-start rounded-lg border px-3 py-2 text-left transition ${meta.toneClass}`}
                >
                  <span className="text-xs font-semibold">{meta.shortLabel}</span>
                  <span className="font-mono text-[11px] opacity-80">{intervals[ratingId]}d</span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    </div>
  );
}
