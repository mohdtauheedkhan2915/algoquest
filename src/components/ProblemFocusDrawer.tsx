import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  Lightbulb,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Unlock,
  X,
} from 'lucide-react';
import { manifest } from '../lib/content';
import { previewIntervals, RATING_META, RATING_ORDER } from '../lib/sm2';
import type { LoadedProblem } from '../types/content';
import type { MasteryRating, ProblemProgress } from '../types/progress';

interface ProblemFocusDrawerProps {
  problem: LoadedProblem | null;
  progress: ProblemProgress | undefined;
  selectedLanguage: string;
  onChangeLanguage: (langId: string) => void;
  onClose: () => void;
  onRate: (
    problem: LoadedProblem,
    rating: MasteryRating,
    meta: { hintsRevealed: number; solutionViewed: boolean }
  ) => void;
}

const HINT_STEPS = [
  { key: 'observation', label: 'Hint 1 · Observation', desc: 'Key structural clue' },
  { key: 'pattern', label: 'Hint 2 · Pattern / Data Structure', desc: 'Approach & invariant' },
  { key: 'complexity', label: 'Hint 3 · Target Time / Space', desc: 'Complexity budget' },
] as const;

export function ProblemFocusDrawer({
  problem,
  progress,
  selectedLanguage,
  onChangeLanguage,
  onClose,
  onRate,
}: ProblemFocusDrawerProps) {
  const [hintsRevealed, setHintsRevealed] = useState(0);
  const [solutionUnlocked, setSolutionUnlocked] = useState(false);
  const [tagsRevealed, setTagsRevealed] = useState(false);
  const [copiedSol, setCopiedSol] = useState(false);
  const [timerSecondsLeft, setTimerSecondsLeft] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  // Reset ephemeral drawer state whenever switching problems
  useEffect(() => {
    if (!problem) return;
    setHintsRevealed(0);
    setSolutionUnlocked(false);
    setTagsRevealed(false);
    setCopiedSol(false);
    setTimerRunning(false);
    setTimerSecondsLeft(problem.bossTimeLimitMinutes * 60);
  }, [problem?.id, problem?.bossTimeLimitMinutes]);

  // Countdown tick for Boss Fight timer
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

  // Escape closes drawer
  useEffect(() => {
    if (!problem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [problem, onClose]);

  const intervals = useMemo(() => previewIntervals(progress), [progress]);

  if (!problem) return null;

  const hideSpoilers = problem.isBoss && !progress && !tagsRevealed;
  const activeLangSpec =
    manifest.languages.find((l) => l.id === selectedLanguage && problem.solutions[l.id]) ??
    manifest.languages.find((l) => Boolean(problem.solutions[l.id]));
  const activeLangId = activeLangSpec?.id ?? 'python';
  const solutionRef = problem.solutions[activeLangId];
  const solutionSource = problem.solutionSources[activeLangId] ?? '';

  const mins = Math.floor(timerSecondsLeft / 60);
  const secs = timerSecondsLeft % 60;
  const timerFormatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const handleCopySolution = async () => {
    try {
      await navigator.clipboard.writeText(solutionSource);
      setCopiedSol(true);
      window.setTimeout(() => setCopiedSol(false), 1400);
    } catch {
      // ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close problem drawer"
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
      />

      {/* Drawer */}
      <aside className="animate-drawer relative z-10 flex h-full w-full max-w-2xl flex-col overflow-hidden border-l border-line bg-surface shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-line bg-surface-elevated px-5 py-4">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              {problem.isBoss ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-amber-400">
                  <Swords className="h-3 w-3" /> Boss Fight · Untagged
                </span>
              ) : (
                <span className="rounded-full border border-line bg-surface-muted px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-ink-muted">
                  {problem.levelTitle}
                </span>
              )}
              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${
                  problem.path === 'core'
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-500'
                    : 'border-indigo-500/35 bg-indigo-500/10 text-indigo-400'
                }`}
              >
                {problem.path === 'core' ? 'Core Path' : 'Full Path'}
              </span>
              <span className="rounded-full border border-line bg-surface px-2 py-0.5 text-[10px] font-semibold text-ink-muted">
                {problem.platform} · Free
              </span>
              <span className="rounded-full border border-line bg-surface px-2 py-0.5 text-[10px] font-semibold text-ink-muted">
                {problem.difficulty}
              </span>
            </div>

            <h2 className="text-lg font-bold tracking-tight text-ink sm:text-xl">
              {problem.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Action bar: external link + Boss timer */}
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={problem.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-500"
            >
              Open Free Problem on {problem.platform}
              <ExternalLink className="h-4 w-4" />
            </a>

            {problem.isBoss && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3 py-1.5">
                <Clock className="h-4 w-4 text-amber-400" />
                <span
                  className={`font-mono text-sm font-bold tabular-nums ${
                    timerSecondsLeft < 300 ? 'text-rose-400' : 'text-amber-300'
                  }`}
                >
                  {timerFormatted}
                </span>
                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  className="rounded-lg border border-amber-500/30 bg-surface/80 p-1 text-amber-300 hover:bg-surface"
                  title={timerRunning ? 'Pause timer' : 'Start Boss Fight timer'}
                >
                  {timerRunning ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerSecondsLeft(problem.bossTimeLimitMinutes * 60);
                  }}
                  className="rounded-lg border border-amber-500/30 bg-surface/80 p-1 text-amber-300 hover:bg-surface"
                  title="Reset timer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Why This Problem + Pattern Tags (spoiler-safe on untagged Boss Fight!) */}
          <div className="rounded-2xl border border-line bg-surface-elevated p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
                <Sparkles className="h-3.5 w-3.5 text-emerald-500" /> Why This Problem
              </span>
              {problem.isBoss && !progress && (
                <button
                  type="button"
                  onClick={() => setTagsRevealed((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-400 hover:underline"
                >
                  {tagsRevealed ? (
                    <>
                      <EyeOff className="h-3 w-3" /> Hide tags
                    </>
                  ) : (
                    <>
                      <Eye className="h-3 w-3" /> Reveal tags early
                    </>
                  )}
                </button>
              )}
            </div>

            {hideSpoilers ? (
              <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-amber-500/35 bg-amber-500/5 px-3.5 py-3 text-xs text-ink-muted">
                <Shield className="h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  <strong className="text-ink">Spoiler shield active:</strong> Pattern tags and rationale are hidden on untagged Boss Fights so you practice real interview problem recognition. Rate your attempt (or reveal above) to unlock them.
                </span>
              </div>
            ) : (
              <>
                <p className="text-sm leading-relaxed text-ink-muted">{problem.whyThisProblem}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {problem.patterns.map((pat) => (
                    <span
                      key={pat}
                      className="rounded-md border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 font-mono text-[11px] text-indigo-400"
                    >
                      {pat}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Spoiler-Safe 3-Step Hint Ladder */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-ink">
                <Lightbulb className="h-4 w-4 text-amber-400" /> Spoiler-Safe 3-Step Hint Ladder
              </h3>
              <span className="font-mono text-[11px] text-ink-subtle">
                {hintsRevealed}/3 revealed
              </span>
            </div>

            <div className="space-y-2">
              {HINT_STEPS.map((step, idx) => {
                const isRevealed = idx < hintsRevealed;
                const isNext = idx === hintsRevealed;
                return (
                  <div
                    key={step.key}
                    className={`rounded-xl border transition ${
                      isRevealed
                        ? 'border-amber-500/30 bg-amber-500/8'
                        : 'border-line bg-surface-elevated'
                    }`}
                  >
                    {isRevealed ? (
                      <div className="px-4 py-3">
                        <p className="mb-1 font-mono text-[11px] font-semibold uppercase tracking-wide text-amber-400">
                          {step.label}
                        </p>
                        <p className="text-sm leading-relaxed text-ink-muted">
                          {problem.hints[step.key]}
                        </p>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!isNext}
                        onClick={() => setHintsRevealed(idx + 1)}
                        className="flex w-full items-center justify-between px-4 py-3 text-left disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <div>
                          <p className="text-xs font-semibold text-ink">{step.label}</p>
                          <p className="text-[11px] text-ink-subtle">{step.desc}</p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-muted">
                          <Lock className="h-3 w-3" /> {isNext ? 'Reveal' : 'Locked'}
                        </span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Spoiler-Locked Canonical Solution */}
          <section className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-ink">
                {solutionUnlocked ? (
                  <Unlock className="h-4 w-4 text-emerald-500" />
                ) : (
                  <Lock className="h-4 w-4 text-ink-subtle" />
                )}
                Canonical Solution
              </h3>

              {/* Multi-language ready switcher */}
              <div className="flex items-center gap-1 rounded-lg border border-line bg-surface-elevated p-0.5">
                {manifest.languages.map((lang) => {
                  const hasSol = Boolean(problem.solutions[lang.id]);
                  const isActive = activeLangId === lang.id;
                  return (
                    <button
                      key={lang.id}
                      type="button"
                      disabled={!hasSol}
                      onClick={() => onChangeLanguage(lang.id)}
                      title={hasSol ? `View ${lang.label} solution` : `${lang.label} coming later under solutions/${lang.directory}/`}
                      className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold transition ${
                        isActive
                          ? 'bg-emerald-600 text-white'
                          : hasSol
                            ? 'text-ink-muted hover:text-ink'
                            : 'cursor-not-allowed text-ink-subtle opacity-50'
                      }`}
                    >
                      {lang.label}
                      {!hasSol && ' · Soon'}
                    </button>
                  );
                })}
              </div>
            </div>

            {!solutionUnlocked ? (
              <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-dashed border-line-strong bg-surface-elevated p-4 sm:flex-row sm:items-center">
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold text-ink">Solution is spoiler-locked</p>
                  <p className="text-xs text-ink-muted">
                    Try the problem and hints first. Unlocking reveals tested {activeLangSpec?.label ?? 'Python 3'} code from{' '}
                    <code className="font-mono text-[11px] text-ink">
                      solutions/{activeLangSpec?.directory ?? 'python'}/
                    </code>
                    .
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSolutionUnlocked(true)}
                  className="shrink-0 rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-emerald-500/50 hover:text-emerald-500"
                >
                  Unlock Solution
                </button>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-line">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-muted px-3.5 py-2">
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-semibold text-emerald-500">
                      Time: {solutionRef?.time}
                    </span>
                    <span className="rounded bg-indigo-500/15 px-2 py-0.5 font-semibold text-indigo-400">
                      Space: {solutionRef?.space}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopySolution}
                    className="inline-flex items-center gap-1 rounded-md border border-line bg-surface px-2 py-1 text-[11px] font-medium text-ink-muted hover:text-ink"
                  >
                    {copiedSol ? (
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
                <pre className="code-block max-h-80 overflow-auto p-4 text-xs leading-relaxed sm:text-[13px]">
                  <code>{solutionSource}</code>
                </pre>
                {solutionRef?.note && (
                  <p className="border-t border-line bg-surface-elevated px-4 py-2.5 text-xs text-ink-muted">
                    <strong className="text-ink">Takeaway:</strong> {solutionRef.note}
                  </p>
                )}
              </div>
            )}
          </section>

          {/* Current SM-2 status if already rated */}
          {progress && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-elevated px-4 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-ink-muted">Current state:</span>
                <span
                  className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                    RATING_META[progress.rating].badgeClass
                  }`}
                >
                  {RATING_META[progress.rating].label}
                </span>
              </div>
              <div className="font-mono text-[11px] text-ink-subtle">
                Next review: <strong className="text-ink">{progress.dueAt}</strong> · ease{' '}
                {progress.ease.toFixed(2)} · {progress.history.length} log(s)
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer: 4-State Mastery Rating */}
        <div className="border-t border-line bg-surface-elevated px-5 py-4">
          <div className="mb-2.5 flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              Rate Your Mastery (SM-2 Lite)
            </p>
            {problem.isBoss && (
              <span className="text-[11px] text-amber-400">
                Alone / w/ Hint unlocks downstream levels
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {RATING_ORDER.map((ratingId) => {
              const meta = RATING_META[ratingId];
              const days = intervals[ratingId];
              const isCurrent = progress?.rating === ratingId;
              return (
                <button
                  key={ratingId}
                  type="button"
                  onClick={() =>
                    onRate(problem, ratingId, {
                      hintsRevealed,
                      solutionViewed: solutionUnlocked,
                    })
                  }
                  className={`flex flex-col items-start rounded-xl border px-3 py-2.5 text-left transition ${
                    meta.toneClass
                  } ${isCurrent ? 'ring-2 ring-current/40' : ''}`}
                >
                  <span className="text-xs font-bold">{meta.label}</span>
                  <span className="mt-0.5 font-mono text-[11px] opacity-90">
                    Next: {days}d{!meta.grantsMasteryCredit && ratingId === 'read_editorial' ? ' · 0 credit' : ''}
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
