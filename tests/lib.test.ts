import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  findFrontierSlugWithData,
  getLevelStatusWithData,
  type DagDataSource,
} from '../src/lib/dag-core';
import { buildDailyQuestFromData } from '../src/lib/quest-core';
import {
  computeSm2Lite,
  isDueForReview,
  isMastered,
  recommendRating,
} from '../src/lib/sm2';
import {
  createDefaultStateWithConfig,
  validateAndMigrateStateWithConfig,
} from '../src/lib/storage-core';
import type { GotchaItem, LoadedLevel, LoadedProblem } from '../src/types/content';
import type { ProblemProgress } from '../src/types/progress';

function makeProblem(
  id: string,
  levelSlug: string,
  opts: Partial<LoadedProblem> = {}
): LoadedProblem {
  return {
    id,
    order: opts.order ?? 1,
    title: opts.title ?? id,
    platform: opts.platform ?? 'LeetCode',
    difficulty: opts.difficulty ?? 'Easy',
    url: opts.url ?? `https://leetcode.com/problems/${id}/`,
    path: opts.path ?? 'core',
    isBoss: opts.isBoss ?? false,
    patterns: opts.patterns ?? ['Test'],
    whyThisProblem: opts.whyThisProblem ?? 'Validates behavior cleanly.',
    hints: {
      observation: 'Obs',
      pattern: 'Pat',
      complexity: 'O(n)',
    },
    solutions: {
      python: { file: `solutions/python/${id}.py`, time: 'O(n)', space: 'O(1)', note: 'Clean' },
    },
    levelSlug,
    levelTitle: levelSlug,
    stageId: 'stage-0',
    stageTitle: 'Foundations',
    bossTimeLimitMinutes: 30,
    solutionSources: { python: 'def solve(): pass' },
  };
}

function makeDagFixture(): { levels: LoadedLevel[]; dag: DagDataSource; gotchas: GotchaItem[] } {
  const lvl1: LoadedLevel = {
    slug: 'lvl-1',
    stageId: 'stage-0',
    order: 1,
    title: 'Level 1',
    subtitle: 'First level',
    status: 'published',
    estimatedHours: 1,
    prerequisites: [],
    visualDiagramId: 'logic-budget',
    bossProblemId: 'p1-boss',
    bossTimeLimitMinutes: 25,
    featuredGotchaIds: ['g1'],
    dailyConcept: { title: 'C1', summary: 'S1', snippet: 'pass' },
    patterns: ['IO'],
    guideMd: '',
    gotchasMd: '',
    problems: [
      makeProblem('p1-a', 'lvl-1', { order: 1, path: 'core' }),
      makeProblem('p1-extra', 'lvl-1', { order: 2, path: 'full' }),
      makeProblem('p1-boss', 'lvl-1', { order: 3, path: 'core', isBoss: true }),
    ],
  };
  const lvl2: LoadedLevel = {
    slug: 'lvl-2',
    stageId: 'stage-1',
    order: 2,
    title: 'Level 2',
    subtitle: 'Second level',
    status: 'published',
    estimatedHours: 2,
    prerequisites: ['lvl-1', 'lvl-planned'],
    visualDiagramId: 'prefix-sum',
    bossProblemId: 'p2-boss',
    bossTimeLimitMinutes: 30,
    featuredGotchaIds: ['g2'],
    dailyConcept: { title: 'C2', summary: 'S2', snippet: 'pass' },
    patterns: ['Hash'],
    guideMd: '',
    gotchasMd: '',
    problems: [
      makeProblem('p2-a', 'lvl-2', { order: 1, path: 'core' }),
      makeProblem('p2-boss', 'lvl-2', { order: 2, path: 'core', isBoss: true }),
    ],
  };
  const dag: DagDataSource = {
    levelBySlug: new Map([
      ['lvl-1', lvl1],
      ['lvl-2', lvl2],
    ]),
    stubBySlug: new Map([
      [
        'lvl-1',
        {
          slug: 'lvl-1',
          title: 'Level 1',
          status: 'published',
          targetTotal: 3,
          targetCore: 2,
          prerequisites: [],
          summary: 'First',
          stageId: 'stage-0',
          stageTitle: 'Foundations',
          isBonusVault: false,
        },
      ],
      [
        'lvl-planned',
        {
          slug: 'lvl-planned',
          title: 'Planned',
          status: 'planned',
          targetTotal: 4,
          targetCore: 2,
          prerequisites: ['lvl-1'],
          summary: 'Planned',
          stageId: 'stage-0',
          stageTitle: 'Foundations',
          isBonusVault: false,
        },
      ],
      [
        'lvl-2',
        {
          slug: 'lvl-2',
          title: 'Level 2',
          status: 'published',
          targetTotal: 2,
          targetCore: 2,
          prerequisites: ['lvl-1', 'lvl-planned'],
          summary: 'Second',
          stageId: 'stage-1',
          stageTitle: 'Core',
          isBonusVault: false,
        },
      ],
    ]),
  };
  const gotchas: GotchaItem[] = [
    { id: 'g1', title: 'G1', severity: 'high', category: 'C', summary: 'S', trap: 'T', fix: 'F', ruleOfThumb: 'R' },
    { id: 'g2', title: 'G2', severity: 'high', category: 'C', summary: 'S', trap: 'T', fix: 'F', ruleOfThumb: 'R' },
    { id: 'g3', title: 'G3', severity: 'high', category: 'C', summary: 'S', trap: 'T', fix: 'F', ruleOfThumb: 'R' },
  ];
  return { levels: [lvl1, lvl2], dag, gotchas };
}

describe('SM-2 lite scheduler', () => {
  it('does not stack intervals when re-rated on the same local day', () => {
    const today = '2026-12-21';
    const first = computeSm2Lite(undefined, 'solved_alone', today);
    assert.equal(first.intervalDays, 14);
    assert.equal(first.replacedToday, false);

    const record: ProblemProgress = {
      problemId: 'lc-1',
      rating: 'solved_alone',
      ease: first.ease,
      repetitions: first.repetitions,
      intervalDays: first.intervalDays,
      dueAt: first.dueAt,
      lastRatedAt: new Date(2026, 11, 21, 10, 0, 0).toISOString(),
      hintsRevealed: 0,
      solutionViewed: false,
      history: [{ at: new Date(2026, 11, 21, 10, 0, 0).toISOString(), rating: 'solved_alone', intervalDays: 14, prevSnapshot: first.prevSnapshot }],
    };

    const repeatSameDay = computeSm2Lite(record, 'solved_alone', today);
    assert.equal(repeatSameDay.replacedToday, true);
    assert.equal(repeatSameDay.intervalDays, 14);
    assert.equal(repeatSameDay.repetitions, 1);

    const switchToHintSameDay = computeSm2Lite(record, 'solved_hint', today);
    assert.equal(switchToHintSameDay.intervalDays, 5);
    assert.equal(switchToHintSameDay.replacedToday, true);
  });

  it('progresses cleanly across separate review days', () => {
    const r1 = computeSm2Lite(undefined, 'solved_alone', '2026-12-01');
    const prog1: ProblemProgress = {
      problemId: 'lc-1',
      rating: 'solved_alone',
      ease: r1.ease,
      repetitions: r1.repetitions,
      intervalDays: r1.intervalDays,
      dueAt: r1.dueAt,
      lastRatedAt: new Date(2026, 11, 1, 9, 0, 0).toISOString(),
      hintsRevealed: 0,
      solutionViewed: false,
      history: [{ at: new Date(2026, 11, 1, 9, 0, 0).toISOString(), rating: 'solved_alone', intervalDays: 14, prevSnapshot: null }],
    };
    const r2 = computeSm2Lite(prog1, 'solved_alone', '2026-12-15');
    assert.equal(r2.intervalDays, 21);
    assert.equal(r2.replacedToday, false);

    const prog2: ProblemProgress = {
      ...prog1,
      ease: r2.ease,
      repetitions: r2.repetitions,
      intervalDays: r2.intervalDays,
      dueAt: r2.dueAt,
      lastRatedAt: new Date(2026, 11, 15, 9, 0, 0).toISOString(),
    };
    const r3 = computeSm2Lite(prog2, 'solved_alone', '2027-01-05');
    assert.ok(r3.intervalDays > 40);

    // Editorial resets credit and schedules 2d
    const ed = computeSm2Lite(prog2, 'read_editorial', '2027-01-05');
    assert.equal(ed.intervalDays, 2);
    assert.equal(ed.repetitions, 0);
  });

  it('handles legacy same-day record without prevSnapshot without stacking', () => {
    const legacy: ProblemProgress = {
      problemId: 'lc-1',
      rating: 'solved_alone',
      ease: 2.6,
      repetitions: 2,
      intervalDays: 21,
      dueAt: '2027-01-11',
      lastRatedAt: new Date(2026, 11, 21, 8, 0, 0).toISOString(),
      hintsRevealed: 0,
      solutionViewed: false,
      history: [{ at: new Date(2026, 11, 21, 8, 0, 0).toISOString(), rating: 'solved_alone', intervalDays: 21 }],
    };
    const next = computeSm2Lite(legacy, 'solved_alone', '2026-12-21');
    assert.equal(next.replacedToday, true);
    assert.equal(next.intervalDays, 14);
  });

  it('recommends honest rating based on hints, tags, and solution disclosure', () => {
    assert.equal(recommendRating({ hintsRevealed: 0, solutionViewed: false, tagsRevealed: false }), 'solved_alone');
    assert.equal(recommendRating({ hintsRevealed: 1, solutionViewed: false, tagsRevealed: false }), 'solved_hint');
    assert.equal(recommendRating({ hintsRevealed: 0, solutionViewed: false, tagsRevealed: true }), 'solved_hint');
    assert.equal(recommendRating({ hintsRevealed: 0, solutionViewed: true, tagsRevealed: false }), 'read_editorial');
  });

  it('checks mastery credit and due dates accurately', () => {
    const base: ProblemProgress = {
      problemId: 'x',
      rating: 'read_editorial',
      ease: 2.3,
      repetitions: 0,
      intervalDays: 2,
      dueAt: '2026-12-21',
      lastRatedAt: new Date(2026, 11, 19, 9, 0, 0).toISOString(),
      hintsRevealed: 0,
      solutionViewed: true,
      history: [],
    };
    assert.equal(isMastered(base), false);
    assert.equal(isDueForReview(base, '2026-12-21'), true);
    assert.equal(isDueForReview(base, '2026-12-20'), false);
    assert.equal(isMastered({ ...base, rating: 'solved_hint' }), true);
  });
});

describe('DAG unlock gates & frontier', () => {
  it('locks downstream published levels behind Boss Fight and skips planned prereqs', () => {
    const { dag } = makeDagFixture();
    const locked = getLevelStatusWithData('lvl-2', {}, false, dag);
    assert.equal(locked.status, 'locked');
    assert.deepEqual(locked.blockingPublishedPrereqs, ['lvl-1']);
    assert.deepEqual(locked.skippedPlannedPrereqs, ['lvl-planned']);

    // Read editorial on boss must NOT unlock downstream
    const editorialBoss: Record<string, ProblemProgress> = {
      'p1-boss': {
        problemId: 'p1-boss',
        rating: 'read_editorial',
        ease: 2.3,
        repetitions: 0,
        intervalDays: 2,
        dueAt: '2026-12-23',
        lastRatedAt: new Date().toISOString(),
        hintsRevealed: 3,
        solutionViewed: true,
        history: [],
      },
    };
    assert.equal(getLevelStatusWithData('lvl-2', editorialBoss, false, dag).status, 'locked');

    // Mentor override unlocks preview
    assert.equal(getLevelStatusWithData('lvl-2', editorialBoss, true, dag).status, 'unlocked');

    // Solved w/ Hint clears Boss Gate and moves frontier forward
    const hintBoss: Record<string, ProblemProgress> = {
      'p1-boss': { ...editorialBoss['p1-boss']!, rating: 'solved_hint' },
    };
    assert.equal(getLevelStatusWithData('lvl-2', hintBoss, false, dag).status, 'unlocked');
    assert.equal(findFrontierSlugWithData(['lvl-1', 'lvl-2'], hintBoss, false, dag), 'lvl-2');
  });
});

describe('Daily Quest generator', () => {
  it('rotates daily gotcha strictly by local date key and prioritizes due revisit reviews', () => {
    const { levels, dag, gotchas } = makeDagFixture();
    const qDay1 = buildDailyQuestFromData({}, 'core', false, '2026-12-21', levels, gotchas, dag);
    const qDay2 = buildDailyQuestFromData({}, 'core', false, '2026-12-22', levels, gotchas, dag);
    assert.notEqual(qDay1.dailyGotcha.id, qDay2.dailyGotcha.id);
    // Core mode excludes p1-extra and holds Boss Fight back until unseen regular problems are attempted
    assert.deepEqual(qDay1.newProblems.map((p) => p.id), ['p1-a']);
    const qAfterRegular = buildDailyQuestFromData(
      {
        'p1-a': {
          problemId: 'p1-a',
          rating: 'solved_alone',
          ease: 2.6,
          repetitions: 1,
          intervalDays: 14,
          dueAt: '2027-01-04',
          lastRatedAt: '2026-12-21T08:00:00Z',
          hintsRevealed: 0,
          solutionViewed: false,
          history: [],
        },
      },
      'core',
      false,
      '2026-12-21',
      levels,
      gotchas,
      dag
    );
    assert.deepEqual(qAfterRegular.newProblems.map((p) => p.id), ['p1-boss']);

    const progressMap: Record<string, ProblemProgress> = {
      'p1-a': {
        problemId: 'p1-a',
        rating: 'solved_hint',
        ease: 2.38,
        repetitions: 1,
        intervalDays: 5,
        dueAt: '2026-12-21',
        lastRatedAt: '2026-12-16T08:00:00Z',
        hintsRevealed: 1,
        solutionViewed: false,
        history: [],
      },
      'p1-boss': {
        problemId: 'p1-boss',
        rating: 'revisit_later',
        ease: 2.5,
        repetitions: 0,
        intervalDays: 1,
        dueAt: '2026-12-21',
        lastRatedAt: '2026-12-20T08:00:00Z',
        hintsRevealed: 0,
        solutionViewed: false,
        history: [],
      },
    };
    const qWithReviews = buildDailyQuestFromData(progressMap, 'full', false, '2026-12-21', levels, gotchas, dag);
    assert.deepEqual(qWithReviews.dueReviews.map((p) => p.id), ['p1-boss', 'p1-a']);
    assert.deepEqual(qWithReviews.newProblems.map((p) => p.id), ['p1-extra']);
  });
});

describe('Storage validation & migration', () => {
  const cfg = {
    defaultLevelSlug: 'lvl-1',
    validLevelSlugs: ['lvl-1', 'lvl-2'],
    defaultLanguage: 'python',
    activeLanguages: ['python'],
  };

  it('migrates legacy v1 backups with xp/activityByDate and resets implicit dark mode to light', () => {
    const legacy = {
      schemaVersion: 1,
      updatedAt: '2026-12-20T18:00:00Z',
      xp: 120,
      activityByDate: { '2026-12-20': 3 },
      problems: {
        'p1-a': {
          problemId: 'p1-a',
          rating: 'solved_alone',
          ease: 2.6,
          repetitions: 1,
          intervalDays: 14,
          dueAt: '2027-01-03',
          lastRatedAt: '2026-12-20T18:00:00Z',
          hintsRevealed: 0,
          solutionViewed: false,
          history: [],
        },
      },
      preferences: {
        pathMode: 'full',
        selectedLanguage: 'python',
        theme: 'dark',
        activeLevelSlug: 'lvl-2',
      },
    };
    const res = validateAndMigrateStateWithConfig(legacy, cfg);
    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.state.preferences.theme, 'light');
      assert.equal(res.state.preferences.mentorOverride, true);
      assert.equal(res.state.preferences.dailyGoal, 2);
      assert.equal(res.state.preferences.pathMode, 'full');
      assert.equal(res.state.preferences.activeLevelSlug, 'lvl-2');
      assert.equal(res.state.problems['p1-a']?.rating, 'solved_alone');
      assert.equal('xp' in res.state, false);
    }
  });

  it('rejects unsupported schema versions and invalid ratings', () => {
    assert.equal(validateAndMigrateStateWithConfig({ schemaVersion: 2 }, cfg).ok, false);
    const bad = createDefaultStateWithConfig(cfg);
    const res = validateAndMigrateStateWithConfig(
      { ...bad, problems: { x: { rating: 'bogus', dueAt: '2026-12-21' } } },
      cfg
    );
    assert.equal(res.ok, false);
  });
});
