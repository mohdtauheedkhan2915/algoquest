import type { Problem } from '../types/content';

export function getDifficultyBadgeClass(diff: Problem['difficulty']): string {
  switch (diff) {
    case 'Warmup':
      return 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-900';
    case 'Easy':
      return 'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-900';
    case 'Medium':
      return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-900';
    case 'Hard':
      return 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-900';
  }
}

export function getDifficultyTextClass(diff: Problem['difficulty']): string {
  switch (diff) {
    case 'Warmup':
      return 'text-sky-700 dark:text-sky-400';
    case 'Easy':
      return 'text-teal-700 dark:text-teal-400';
    case 'Medium':
      return 'text-amber-700 dark:text-amber-400';
    case 'Hard':
      return 'text-rose-700 dark:text-rose-400';
  }
}

export function getRatingDotClass(rating: 'solved_alone' | 'solved_hint' | 'read_editorial' | 'revisit_later'): string {
  switch (rating) {
    case 'solved_alone':
      return 'bg-teal-600 dark:bg-teal-400';
    case 'solved_hint':
      return 'bg-amber-500';
    case 'read_editorial':
      return 'bg-purple-600 dark:bg-purple-400';
    case 'revisit_later':
      return 'bg-rose-600 dark:bg-rose-400';
  }
}

export function getPlatformDotClass(platform: Problem['platform']): string {
  switch (platform) {
    case 'LeetCode':
      return 'bg-amber-500';
    case 'CSES':
      return 'bg-teal-600 dark:bg-teal-400';
    case 'AtCoder':
      return 'bg-sky-600 dark:bg-sky-400';
    case 'HackerRank':
      return 'bg-lime-600 dark:bg-lime-400';
  }
}

export function getPlatformTextClass(platform: Problem['platform']): string {
  switch (platform) {
    case 'LeetCode':
      return 'text-amber-700 dark:text-amber-300';
    case 'CSES':
      return 'text-teal-700 dark:text-teal-300';
    case 'AtCoder':
      return 'text-sky-700 dark:text-sky-300';
    case 'HackerRank':
      return 'text-lime-700 dark:text-lime-300';
  }
}
