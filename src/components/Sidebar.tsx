import { Moon, Sun } from 'lucide-react';
import { manifest } from '../lib/content';
import type { PathMode, ScreenId } from '../types/progress';

interface SidebarProps {
  activeScreen: ScreenId;
  onSelectScreen: (screen: ScreenId) => void;
  pathMode: PathMode;
  onChangePathMode: (mode: PathMode) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  dueCount: number;
  masteredCount: number;
  totalOnPath: number;
}

const NAV_ITEMS: { id: ScreenId; label: string; short: string }[] = [
  { id: 'quest', label: "Today's Quest", short: 'Today' },
  { id: 'tree', label: 'Skill Tree', short: 'Tree' },
  { id: 'guide', label: 'Level Guide', short: 'Guide' },
  { id: 'progress', label: 'Progress & Backup', short: 'Backup' },
];

export function Sidebar({
  activeScreen,
  onSelectScreen,
  pathMode,
  onChangePathMode,
  theme,
  onToggleTheme,
  dueCount,
  masteredCount,
  totalOnPath,
}: SidebarProps) {
  return (
    <>
      {/* Desktop minimal rail */}
      <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col justify-between border-r border-line bg-surface px-4 py-6 lg:flex">
        <div className="space-y-8">
          <div className="flex items-center justify-between px-2">
            <span className="text-sm font-semibold tracking-tight text-ink">
              {manifest.appName}
            </span>
            <button
              type="button"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to night mode'}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to night mode'}
              className="flex h-7 w-7 items-center justify-center rounded-md text-ink-muted transition hover:bg-surface-muted hover:text-ink"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          <nav className="space-y-0.5">
            {NAV_ITEMS.map((item) => {
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectScreen(item.id)}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm transition ${
                    isActive
                      ? 'bg-surface-muted font-medium text-ink'
                      : 'text-ink-muted hover:bg-surface-elevated hover:text-ink'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'quest' && dueCount > 0 && (
                    <span className="font-mono text-xs text-ink-subtle">{dueCount}</span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-4 px-2">
          {/* Core / Full toggle */}
          <div className="grid grid-cols-2 rounded-lg border border-line bg-surface-elevated p-0.5 text-xs">
            <button
              type="button"
              onClick={() => onChangePathMode('core')}
              className={`rounded-md py-1 font-medium transition ${
                pathMode === 'core'
                  ? 'bg-ink text-canvas'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Core
            </button>
            <button
              type="button"
              onClick={() => onChangePathMode('full')}
              className={`rounded-md py-1 font-medium transition ${
                pathMode === 'full'
                  ? 'bg-ink text-canvas'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Full
            </button>
          </div>

          <div className="flex items-center justify-between text-xs text-ink-subtle">
            <span>Mastered</span>
            <span className="font-mono text-ink">
              {masteredCount}/{totalOnPath}
            </span>
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface px-4 py-3 lg:hidden">
        <span className="text-sm font-semibold tracking-tight text-ink">
          {manifest.appName}
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onChangePathMode(pathMode === 'core' ? 'full' : 'core')}
            className="rounded-md border border-line px-2 py-1 text-xs font-medium text-ink"
          >
            {pathMode === 'core' ? 'Core' : 'Full'}
          </button>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to night mode'}
            className="flex h-7 w-7 items-center justify-center rounded-md text-ink-muted hover:text-ink"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile bottom tabs */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-surface px-2 py-2 lg:hidden">
        {NAV_ITEMS.map((item) => {
          const isActive = activeScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectScreen(item.id)}
              className={`rounded-lg py-1.5 text-xs transition ${
                isActive ? 'bg-surface-muted font-medium text-ink' : 'text-ink-muted'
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
