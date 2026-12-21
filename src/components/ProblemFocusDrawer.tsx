import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Pause, Play, RotateCcw, X } from 'lucide-react';
import { manifest } from '../lib/content';
import {
  previewIntervals,
  RATING_META,
  RATING_ORDER,
  recommendRating,
  toLocalDateKey,
} from '../lib/sm2';
import { getDifficultyBadgeClass, getPlatformDotClass } from '../lib/styles';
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
  { key: 'observation', label: '1. Observation' },
  { key: 'pattern', label: '2. Pattern / Data Structure' },
  { key: 'complexity', label: '3. Target Time / Space' },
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

  // Restore saved disclosure state on same-day reopen (don't silently erase used hints)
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

  // Body scroll lock + focus trap entry/restore for dialog accessibility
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
  const suggestedRating = recommendRating(disclosureMeta);
  const usedHelp = hintsRevealed > 0 || solutionUnlocked || tagsRevealed;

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
        className="fixed inset-0 bg-black/40 dark:bg-black/75"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="focus-drawer-title"
        className="animate-drawer relative z-10 flex h-full w-full max-w-xl flex-col overflow-hidden border-l border-line bg-surface"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-line bg-surface-elevated px-6 py-5">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${getDifficultyBadgeClass(problem.difficulty)}`}
              >
                {problem.difficulty}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-ink-muted">
                <span className={`h-2 w-2 rounded-full ${getPlatformDotClass(problem.platform)}`} />
                {problem.platform} · Free
              </span>
              {problem.isBoss && (
                <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  Untagged Boss Fight
                </span>
              )}
            </div>
            <h2
              id="focus-drawer-title"
              className="text-lg font-bold tracking-tight text-ink"
            >
              {problem.title}
            </h2>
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

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
          {/* External Link + optional Boss Timer */}
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={problem.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-hover dark:text-black"
            >
              Open on {problem.platform}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            {problem.isBoss && (
              <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 dark:border-amber-900 dark:bg-amber-950/40">
                <span className="font-mono text-xs font-semibold tabular-nums text-amber-900 dark:text-amber-200">
                  {timerFormatted}
                </span>
                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  className="text-amber-700 hover:text-amber-900 dark:text-amber-300"
                  title={timerRunning ? 'Pause timer' : 'Start timer'}
                  aria-label={timerRunning ? 'Pause timer' : 'Start timer'}
                >
                  {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerSecondsLeft(problem.bossTimeLimitMinutes * 60);
                  }}
                  className="text-amber-700 hover:text-amber-900 dark:text-amber-300"
                  title="Reset timer"
                  aria-label="Reset timer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Why this problem */}
          <div className="space-y-2 border-t border-line pt-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Why this problem
              </h3>
              {problem.isBoss && !bossSolved && (
                <button
                  type="button"
                  onClick={() => setTagsRevealed((v) => !v)}
                  className="text-xs font-medium text-brand hover:underline"
                >
                  {tagsRevealed ? 'Hide tags' : 'Reveal tags'}
                </button>
              )}
            </div>

            {hideSpoilers ? (
              <p className="rounded-lg border border-dashed border-amber-300 bg-amber-50/50 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/25 dark:text-amber-200">
                Pattern tags and rationale stay hidden until you solve it (or reveal early).
              </p>
            ) : (
              <>
                <p className="text-sm leading-relaxed text-ink-muted">{problem.whyThisProblem}</p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {problem.patterns.map((pat) => (
                    <span
                      key={pat}
                      className="rounded-md border border-purple-200 bg-purple-50 px-2 py-0.5 font-mono text-[11px] text-purple-800 dark:border-purple-900 dark:bg-purple-950/40 dark:text-purple-300"
                    >
                      {pat}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* 3-Step Hint Ladder */}
          <section className="space-y-2.5 border-t border-line pt-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Hints
              </h3>
              <span className="font-mono text-xs text-amber-700 dark:text-amber-300">
                {hintsRevealed}/3
              </span>
            </div>

            <div className="divide-y divide-line overflow-hidden rounded-xl border border-line">
              {HINT_STEPS.map((step, idx) => {
                const isRevealed = idx < hintsRevealed;
                const isNext = idx === hintsRevealed;
                return isRevealed ? (
                  <div
                    key={step.key}
                    className="space-y-1 bg-amber-50/60 px-4 py-3 dark:bg-amber-950/25"
                  >
                    <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                      {step.label}
                    </p>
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
                    className="flex w-full items-center justify-between px-4 py-3 text-left text-xs transition hover:bg-surface-elevated disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <span className="font-medium text-ink">{step.label}</span>
                    <span className={isNext ? 'font-semibold text-brand' : 'text-ink-subtle'}>
                      {isNext ? 'Reveal' : 'Locked'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Reference Solution */}
          <section className="space-y-2.5 border-t border-line pt-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Solution ({activeLangSpec?.label ?? 'Python 3'})
              </h3>
              {manifest.languages.length > 1 && (
                <div className="flex gap-2 text-xs">
                  {manifest.languages.map((lang) => {
                    const hasSol = Boolean(problem.solutions[lang.id]);
                    return (
                      <button
                        key={lang.id}
                        type="button"
                        disabled={!hasSol}
                        onClick={() => onChangeLanguage(lang.id)}
                        className={
                          activeLangId === lang.id
                            ? 'font-semibold text-teal-ink'
                            : 'text-ink-subtle disabled:opacity-50'
                        }
                      >
                        {lang.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {!solutionUnlocked ? (
              <button
                type="button"
                onClick={() => setSolutionUnlocked(true)}
                className="w-full rounded-xl border border-dashed border-line-strong bg-surface-elevated px-4 py-3.5 text-center text-xs font-medium text-ink-muted transition hover:border-teal-400 hover:text-teal-ink"
              >
                Click to reveal Python 3 solution
              </button>
            ) : (
              <div className="overflow-hidden rounded-xl border border-teal-200 dark:border-teal-900">
                <div className="flex items-center justify-between border-b border-teal-200 bg-teal-50 px-3.5 py-2 text-xs dark:border-teal-900 dark:bg-teal-950/45">
                  <span className="font-mono font-medium text-teal-800 dark:text-teal-300">
                    {solutionRef?.time} time · {solutionRef?.space} space
                  </span>
                  <button
                    type="button"
                    onClick={handleCopySolution}
                    className="inline-flex items-center gap-1 text-teal-700 hover:underline dark:text-teal-300"
                  >
                    {copiedSol ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copiedSol ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <pre className="code-block max-h-72 overflow-auto p-4 text-xs leading-relaxed">
                  <PythonCode code={solutionSource} />
                </pre>
                {solutionRef?.note && (
                  <p className="border-t border-line bg-surface-elevated px-4 py-2.5 text-xs text-ink-muted">
                    {solutionRef.note}
                  </p>
                )}
              </div>
            )}
          </section>

          {progress && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-xs">
              <p className="font-mono text-ink-subtle">
                Last rated:{' '}
                <span className="font-semibold text-ink">{RATING_META[progress.rating].label}</span>{' '}
                · Due {progress.dueAt} · ease {progress.ease.toFixed(2)}
              </p>

              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="text-ink-muted underline underline-offset-4 hover:text-rose-600 dark:hover:text-rose-400"
                >
                  Clear rating
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="text-ink-subtle hover:text-ink"
                  >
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
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer: 4-state SM-2 rating */}
        <div className="border-t border-line bg-surface-elevated px-6 py-4">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-1 text-xs">
            <p className="font-medium text-ink-muted">
              Rate recall
              {problem.isBoss ? ' (Alone or w/ Hint unlocks next level)' : ''}
            </p>
            {usedHelp && (
              <span className="text-[11px] text-amber-700 dark:text-amber-300">
                Suggested: <strong>{RATING_META[suggestedRating].label}</strong>
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {RATING_ORDER.map((ratingId) => {
              const meta = RATING_META[ratingId];
              const days = intervals[ratingId];
              const isRecommended = usedHelp && ratingId === suggestedRating;
              return (
                <button
                  key={ratingId}
                  type="button"
                  onClick={() => onRate(problem, ratingId, disclosureMeta)}
                  className={`flex flex-col items-start rounded-lg border px-3 py-2 text-left transition ${meta.toneClass} ${
                    isRecommended ? 'ring-2 ring-current/45' : ''
                  }`}
                >
                  <span className="text-xs font-semibold">{meta.label}</span>
                  <span className="font-mono text-[11px] opacity-85">
                    {days}d{!meta.grantsMasteryCredit && ratingId === 'read_editorial' ? ' · 0cr' : ''}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    </div>
  );
}
