import {
  BookOpen,
  Compass,
  Database,
  Flame,
  GitBranch,
  Moon,
  Sun,
  Trophy,
} from 'lucide-react';
import { authoredStats, manifest } from '../lib/content';
import type { PathMode, ScreenId } from '../types/progress';

interface SidebarProps {
  activeScreen: ScreenId;
  onSelectScreen: (screen: ScreenId) => void;
  pathMode: PathMode;
  onChangePathMode: (mode: PathMode) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  xp: number;
  streak: number;
  dueCount: number;
  masteredCount: number;
  totalOnPath: number;
}

const NAV_ITEMS: { id: ScreenId; label: string; short: string; key: string; icon: typeof Compass }[] = [
  { id: 'quest', label: "Today's Quest", short: 'Quest', key: '1', icon: Compass },
  { id: 'tree', label: 'Skill Tree', short: 'Tree', key: '2', icon: GitBranch },
  { id: 'guide', label: 'Level Guide', short: 'Guide', key: '3', icon: BookOpen },
  { id: 'progress', label: 'Progress & Backup', short: 'Backup', key: '4', icon: Database },
];

export function Sidebar({
  activeScreen,
  onSelectScreen,
  pathMode,
  onChangePathMode,
  theme,
  onToggleTheme,
  xp,
  streak,
  dueCount,
  masteredCount,
  totalOnPath,
}: SidebarProps) {
  const pct = totalOnPath > 0 ? Math.round((masteredCount / totalOnPath) * 100) : 0;

  return (
    <>
      {/* Desktop Left Rail */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-line bg-surface px-4 py-5 lg:flex">
        <div className="space-y-6">
          {/* Brand */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/10 font-mono text-sm font-extrabold text-emerald-500">
                AQ
              </div>
              <div>
                <p className="text-sm font-bold tracking-tight text-ink">{manifest.appName}</p>
                <p className="text-[11px] text-ink-subtle">$0/mo · Local-first</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onToggleTheme}
              title="Toggle theme"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface-elevated text-ink-muted hover:text-ink"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>

          {/* Core vs Full Path Toggle */}
          <div className="rounded-xl border border-line bg-surface-elevated p-2">
            <p className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-subtle">
              Curriculum Path
            </p>
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-surface-muted p-0.5">
              <button
                type="button"
                onClick={() => onChangePathMode('core')}
                className={`rounded-md px-2 py-1.5 text-xs font-semibold transition ${
                  pathMode === 'core'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                Core (~{manifest.targets.coreProblems})
              </button>
              <button
                type="button"
                onClick={() => onChangePathMode('full')}
                className={`rounded-md px-2 py-1.5 text-xs font-semibold transition ${
                  pathMode === 'full'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                Full ({manifest.targets.fullProblems})
              </button>
            </div>
            <p className="mt-1.5 px-1 text-[10px] text-ink-subtle">
              Vertical slice live: {authoredStats.coreProblems} Core / {authoredStats.totalProblems} Full
            </p>
          </div>

          {/* Navigation */}
          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectScreen(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-emerald-500/12 text-emerald-500 ring-1 ring-emerald-500/30'
                      : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.id === 'quest' && dueCount > 0 && (
                    <span className="rounded-full bg-rose-500 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                      {dueCount}
                    </span>
                  )}
                  <kbd className="rounded border border-line bg-surface-elevated px-1.5 py-0.5 font-mono text-[10px] text-ink-subtle">
                    {item.key}
                  </kbd>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Status HUD */}
        <div className="space-y-3 rounded-2xl border border-line bg-surface-elevated p-3.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
              <Flame className="h-4 w-4" /> {streak}d streak
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-emerald-500">
              <Trophy className="h-3.5 w-3.5" /> {xp} XP
            </span>
          </div>
          <div>
            <div className="mb-1 flex items-center justify-between text-[11px] text-ink-muted">
              <span>Live slice mastery</span>
              <span className="font-mono font-semibold text-ink">
                {masteredCount}/{totalOnPath} ({pct}%)
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Top Compact Bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface/95 px-4 py-2.5 backdrop-blur lg:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/35 bg-emerald-500/10 font-mono text-xs font-extrabold text-emerald-500">
            AQ
          </div>
          <span className="text-sm font-bold text-ink">{manifest.appName}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChangePathMode(pathMode === 'core' ? 'full' : 'core')}
            className="rounded-lg border border-line bg-surface-elevated px-2 py-1 font-mono text-[11px] font-semibold text-ink"
          >
            {pathMode === 'core' ? 'Core' : 'Full'}
          </button>
          <span className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-elevated px-2 py-1 font-mono text-[11px] font-semibold text-amber-400">
            <Flame className="h-3 w-3" /> {streak}
          </span>
          <button
            type="button"
            onClick={onToggleTheme}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface-elevated text-ink-muted"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Bottom Nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-surface/95 px-2 py-1.5 backdrop-blur lg:hidden">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectScreen(item.id)}
              className={`relative flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium ${
                isActive ? 'text-emerald-500' : 'text-ink-muted'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{item.short}</span>
              {item.id === 'quest' && dueCount > 0 && (
                <span className="absolute right-4 top-1 h-2 w-2 rounded-full bg-rose-500" />
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
}
