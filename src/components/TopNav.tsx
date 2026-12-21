import { Moon, Sun } from 'lucide-react';
import { manifest } from '../lib/content';
import type { ScreenId } from '../types/progress';

interface TopNavProps {
  activeScreen: ScreenId;
  onSelectScreen: (screen: ScreenId) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  todayProblemCount: number;
  dueReviewCount: number;
}

const NAV_ITEMS: { id: ScreenId; label: string; shortLabel?: string }[] = [
  { id: 'tree', label: 'Sheet' },
  { id: 'quest', label: "Today's Schedule", shortLabel: 'Schedule' },
  { id: 'progress', label: 'Backup' },
];

export function TopNav({
  activeScreen,
  onSelectScreen,
  theme,
  onToggleTheme,
  todayProblemCount,
  dueReviewCount,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6">
        <button
          type="button"
          onClick={() => onSelectScreen('tree')}
          className="flex shrink-0 items-center gap-2 text-sm font-bold tracking-tight text-ink"
        >
          <span className="h-2 w-2 rounded-full bg-brand" />
          {manifest.appName}
        </button>

        <nav className="flex h-full items-center gap-0.5 sm:gap-1" aria-label="Primary">
          {NAV_ITEMS.map((item, idx) => {
            const isActive =
              activeScreen === item.id || (item.id === 'tree' && activeScreen === 'guide');
            const isSchedule = item.id === 'quest';
            const badgeColor =
              todayProblemCount === 0
                ? 'text-teal-ink'
                : dueReviewCount > 0
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-brand';
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                aria-keyshortcuts={String(idx + 1)}
                aria-label={
                  isSchedule
                    ? `${item.label}, ${todayProblemCount} problem${todayProblemCount === 1 ? '' : 's'} to solve`
                    : item.label
                }
                onClick={() => onSelectScreen(item.id)}
                className={`relative flex h-full items-center gap-1.5 whitespace-nowrap px-2 text-[13px] transition sm:px-3 sm:text-sm ${
                  isActive
                    ? 'font-semibold text-ink'
                    : 'font-normal text-ink-muted hover:text-ink'
                }`}
              >
                {item.shortLabel ? (
                  <>
                    <span className="hidden sm:inline">{item.label}</span>
                    <span className="sm:hidden">{item.shortLabel}</span>
                  </>
                ) : (
                  <span>{item.label}</span>
                )}
                {isSchedule && (
                  <span
                    className={`font-mono text-[11px] font-semibold tabular-nums ${badgeColor}`}
                    title={`${todayProblemCount} problem${todayProblemCount === 1 ? '' : 's'} to solve today`}
                  >
                    {todayProblemCount}
                  </span>
                )}
                {isActive && (
                  <span className="absolute inset-x-2 bottom-0 h-0.5 bg-brand sm:inset-x-3" />
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to night mode'}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to night mode'}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-ink-muted transition hover:bg-surface-muted hover:text-ink"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
