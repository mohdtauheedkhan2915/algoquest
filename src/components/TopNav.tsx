import { Moon, Sun } from 'lucide-react';
import { manifest } from '../lib/content';
import type { PathMode, ScreenId } from '../types/progress';

interface TopNavProps {
  activeScreen: ScreenId;
  onSelectScreen: (screen: ScreenId) => void;
  pathMode: PathMode;
  onChangePathMode: (mode: PathMode) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  dueCount: number;
}

const NAV_ITEMS: { id: ScreenId; label: string; short: string }[] = [
  { id: 'quest', label: "Today's Quest", short: 'Today' },
  { id: 'tree', label: 'Skill Tree', short: 'Sheet' },
  { id: 'guide', label: 'Level Guide', short: 'Guide' },
  { id: 'progress', label: 'Progress & Backup', short: 'Progress' },
];

export function TopNav({
  activeScreen,
  onSelectScreen,
  pathMode,
  onChangePathMode,
  theme,
  onToggleTheme,
  dueCount,
}: TopNavProps) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-15 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onSelectScreen('quest')}
            className="flex shrink-0 items-center gap-2.5"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand font-mono text-xs font-bold text-white dark:text-black">
              AQ
            </span>
            <span className="text-sm font-bold tracking-tight text-ink">
              {manifest.appName}
            </span>
          </button>

          {/* Desktop Center Nav */}
          <nav className="hidden h-full items-center gap-1 md:flex" aria-label="Primary">
            {NAV_ITEMS.map((item, idx) => {
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  aria-keyshortcuts={String(idx + 1)}
                  title={`${item.label} (${idx + 1})`}
                  onClick={() => onSelectScreen(item.id)}
                  className={`relative flex h-full items-center gap-1.5 px-3.5 text-sm transition ${
                    isActive
                      ? 'font-semibold text-brand'
                      : 'font-medium text-ink-muted hover:text-ink'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'quest' && dueCount > 0 && (
                    <span className="rounded-full bg-rose-600 px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-none text-white dark:bg-rose-500">
                      {dueCount}
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-t bg-brand" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Core/Full + Night Mode */}
          <div className="flex shrink-0 items-center gap-2.5">
            <div className="inline-flex rounded-lg border border-line bg-surface-elevated p-0.5 text-xs">
              <button
                type="button"
                onClick={() => onChangePathMode('core')}
                className={`rounded-md px-2.5 py-1 font-medium transition ${
                  pathMode === 'core'
                    ? 'bg-brand text-white dark:text-black'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                Core
              </button>
              <button
                type="button"
                onClick={() => onChangePathMode('full')}
                className={`rounded-md px-2.5 py-1 font-medium transition ${
                  pathMode === 'full'
                    ? 'bg-brand text-white dark:text-black'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                Full
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to night mode'}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to night mode'}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface-elevated text-ink-muted transition hover:border-line-strong hover:text-ink"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Primary mobile"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-surface px-2 py-2 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectScreen(item.id)}
              className={`rounded-lg py-1.5 text-xs transition ${
                isActive
                  ? 'bg-brand-soft font-semibold text-brand'
                  : 'text-ink-muted'
              }`}
            >
              {item.short}
              {item.id === 'quest' && dueCount > 0 ? ` (${dueCount})` : ''}
            </button>
          );
        })}
      </nav>
    </>
  );
}
