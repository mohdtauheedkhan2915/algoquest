import { Moon, Sun } from 'lucide-react';
import { manifest } from '../lib/content';
import type { ScreenId } from '../types/progress';

interface TopNavProps {
  activeScreen: ScreenId;
  onSelectScreen: (screen: ScreenId) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  dueCount: number;
}

const NAV_ITEMS: { id: ScreenId; label: string }[] = [
  { id: 'tree', label: 'Sheet' },
  { id: 'quest', label: 'Today' },
  { id: 'progress', label: 'Backup' },
];

export function TopNav({
  activeScreen,
  onSelectScreen,
  theme,
  onToggleTheme,
  dueCount,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onSelectScreen('tree')}
          className="flex shrink-0 items-center gap-2 text-sm font-bold tracking-tight text-ink"
        >
          <span className="h-2 w-2 rounded-full bg-brand" />
          {manifest.appName}
        </button>

        <nav className="flex h-full items-center gap-1" aria-label="Primary">
          {NAV_ITEMS.map((item, idx) => {
            const isActive =
              activeScreen === item.id || (item.id === 'tree' && activeScreen === 'guide');
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                aria-keyshortcuts={String(idx + 1)}
                onClick={() => onSelectScreen(item.id)}
                className={`relative flex h-full items-center gap-1.5 px-3 text-sm transition ${
                  isActive
                    ? 'font-semibold text-ink'
                    : 'font-normal text-ink-muted hover:text-ink'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'quest' && dueCount > 0 && (
                  <span className="font-mono text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                    {dueCount}
                  </span>
                )}
                {isActive && (
                  <span className="absolute inset-x-3 bottom-0 h-0.5 bg-brand" />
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
