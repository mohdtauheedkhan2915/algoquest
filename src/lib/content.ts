import manifestJson from '../../content/manifest.json';
import pythonGotchasJson from '../../content/gotchas/python.json';
import type {
  GotchaItem,
  LevelMeta,
  LoadedLevel,
  LoadedProblem,
  Manifest,
  Problem,
  Stage,
  StageLevelStub,
} from '../types/content';

export const manifest = manifestJson as Manifest;
export const canonicalPythonGotchas = pythonGotchasJson as GotchaItem[];

const stageModules = import.meta.glob('../../content/stages/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, Stage>;

const levelMetaModules = import.meta.glob('../../content/levels/*/level.json', {
  eager: true,
  import: 'default',
}) as Record<string, LevelMeta>;

const levelProblemsModules = import.meta.glob('../../content/levels/*/problems.json', {
  eager: true,
  import: 'default',
}) as Record<string, Problem[]>;

const levelGuideModules = import.meta.glob('../../content/levels/*/guide.md', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

const levelGotchasModules = import.meta.glob('../../content/levels/*/gotchas.md', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

const solutionSourceModules = import.meta.glob('../../content/levels/*/solutions/**/*', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>;

export const stages: Stage[] = manifest.stages
  .map((id) => {
    const match = Object.entries(stageModules).find(([p]) => p.endsWith(`/stages/${id}.json`));
    return match?.[1];
  })
  .filter((s): s is Stage => Boolean(s))
  .sort((a, b) => a.order - b.order);

const stageById = new Map(stages.map((s) => [s.id, s]));

export const allLevelStubs: (StageLevelStub & { stageId: string; stageTitle: string; isBonusVault: boolean })[] =
  stages.flatMap((s) =>
    s.levels.map((lvl) => ({
      ...lvl,
      stageId: s.id,
      stageTitle: s.shortTitle,
      isBonusVault: s.isBonusVault,
    }))
  );

export const stubBySlug = new Map(allLevelStubs.map((s) => [s.slug, s]));

function extractSlugFromPath(path: string): string | null {
  const match = path.match(/\/content\/levels\/([^/]+)\//);
  return match?.[1] ?? null;
}

const loadedLevelsMap = new Map<string, LoadedLevel>();
const allProblemsList: LoadedProblem[] = [];

for (const [metaPath, meta] of Object.entries(levelMetaModules)) {
  const slug = extractSlugFromPath(metaPath);
  if (!slug) continue;

  const rawProblems =
    Object.entries(levelProblemsModules).find(([p]) => p.endsWith(`/levels/${slug}/problems.json`))?.[1] ?? [];
  const guideMd =
    Object.entries(levelGuideModules).find(([p]) => p.endsWith(`/levels/${slug}/guide.md`))?.[1] ?? '';
  const gotchasMd =
    Object.entries(levelGotchasModules).find(([p]) => p.endsWith(`/levels/${slug}/gotchas.md`))?.[1] ?? '';

  const stage = stageById.get(meta.stageId);

  const problems: LoadedProblem[] = [...rawProblems]
    .sort((a, b) => a.order - b.order)
    .map((prob) => {
      const solutionSources: Record<string, string> = {};
      for (const [langId, ref] of Object.entries(prob.solutions)) {
        const suffix = `/levels/${slug}/${ref.file}`;
        const srcEntry = Object.entries(solutionSourceModules).find(([p]) => p.endsWith(suffix));
        if (srcEntry) {
          solutionSources[langId] = srcEntry[1];
        }
      }
      const loaded: LoadedProblem = {
        ...prob,
        levelSlug: slug,
        levelTitle: meta.title,
        stageId: meta.stageId,
        stageTitle: stage?.shortTitle ?? meta.stageId,
        bossTimeLimitMinutes: meta.bossTimeLimitMinutes,
        solutionSources,
      };
      allProblemsList.push(loaded);
      return loaded;
    });

  loadedLevelsMap.set(slug, {
    ...meta,
    guideMd,
    gotchasMd,
    problems,
  });
}

export const publishedLevels: LoadedLevel[] = [...loadedLevelsMap.values()].sort((a, b) => a.order - b.order);
export const allProblems: LoadedProblem[] = allProblemsList;
export const problemById = new Map(allProblems.map((p) => [p.id, p]));
export const levelBySlug = loadedLevelsMap;

export const authoredStats = {
  publishedLevelCount: publishedLevels.length,
  totalProblems: allProblems.length,
  coreProblems: allProblems.filter((p) => p.path === 'core').length,
  bossCount: allProblems.filter((p) => p.isBoss).length,
};
