import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

const ROOT = path.resolve(process.cwd());
const CONTENT_DIR = path.join(ROOT, 'content');

const LanguageSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  extension: z.string().min(1),
  directory: z.string().min(1),
  status: z.enum(['active', 'planned']),
  highlight: z.string().min(1),
});

const ManifestSchema = z.object({
  schemaVersion: z.number().int().positive(),
  appName: z.string().min(1),
  tagline: z.string().min(1),
  defaultLanguage: z.string().min(1),
  languages: z.array(LanguageSchema).min(1),
  stages: z.array(z.string().min(1)).min(1),
  allowedFreeDomains: z.array(z.string().min(1)).min(1),
  targets: z.object({
    coreProblems: z.number().int().positive(),
    fullProblems: z.number().int().positive(),
    mainLevels: z.number().int().positive(),
    bonusVaultLevels: z.number().int().nonnegative(),
  }),
});

const GotchaSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  severity: z.enum(['critical', 'high', 'medium']),
  category: z.string().min(1),
  summary: z.string().min(10),
  trap: z.string().min(5),
  fix: z.string().min(5),
  ruleOfThumb: z.string().min(10),
});

const StageLevelStubSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(1),
  status: z.enum(['published', 'planned']),
  targetTotal: z.number().int().nonnegative(),
  targetCore: z.number().int().nonnegative(),
  prerequisites: z.array(z.string().min(1)),
  summary: z.string().min(10),
});

const StageSchema = z.object({
  id: z.string().min(1),
  order: z.number().int().nonnegative(),
  title: z.string().min(1),
  shortTitle: z.string().min(1),
  description: z.string().min(10),
  targetProblems: z.number().int().nonnegative(),
  targetCore: z.number().int().nonnegative(),
  isBonusVault: z.boolean(),
  scopeNotice: z.string().optional(),
  levels: z.array(StageLevelStubSchema).min(1),
});

const LevelSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  stageId: z.string().min(1),
  order: z.number().int().positive(),
  title: z.string().min(1),
  subtitle: z.string().min(10),
  status: z.enum(['published', 'planned']),
  estimatedHours: z.number().positive(),
  prerequisites: z.array(z.string().min(1)),
  visualDiagramId: z.string().min(1),
  bossProblemId: z.string().min(1),
  bossTimeLimitMinutes: z.number().int().positive(),
  featuredGotchaIds: z.array(z.string().min(1)).min(1),
  dailyConcept: z.object({
    title: z.string().min(1),
    summary: z.string().min(10),
    snippet: z.string().min(5),
  }),
  patterns: z.array(z.string().min(1)).min(1),
});

const SolutionRefSchema = z.object({
  file: z.string().min(1),
  time: z.string().min(1),
  space: z.string().min(1),
  note: z.string().min(5),
});

const ProblemSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  order: z.number().int().positive(),
  title: z.string().min(1),
  platform: z.enum(['HackerRank', 'AtCoder', 'CSES', 'LeetCode']),
  difficulty: z.enum(['Warmup', 'Easy', 'Medium', 'Hard']),
  url: z.string().url(),
  path: z.enum(['core', 'full']),
  isBoss: z.boolean(),
  patterns: z.array(z.string().min(1)).min(1),
  whyThisProblem: z.string().min(20),
  hints: z.object({
    observation: z.string().min(10),
    pattern: z.string().min(10),
    complexity: z.string().min(10),
  }),
  solutions: z.record(z.string(), SolutionRefSchema),
});

const PREMIUM_URL_PATTERNS = [/premium/i, /leetcode\.com\/subscribe/i, /hackerrank\.com\/premium/i];

function readJson(filePath: string): unknown {
  const raw = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(raw);
}

function fail(errors: string[]): never {
  console.error(`\n❌ Content validation failed with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(`  • ${err}`);
  }
  process.exit(1);
}

function main() {
  const errors: string[] = [];

  const manifestResult = ManifestSchema.safeParse(readJson(path.join(CONTENT_DIR, 'manifest.json')));
  if (!manifestResult.success) {
    errors.push(`manifest.json invalid: ${manifestResult.error.message}`);
    fail(errors);
  }
  const manifest = manifestResult.data;
  const activeLanguages = manifest.languages.filter((l) => l.status === 'active');
  const allowedDomains = new Set(manifest.allowedFreeDomains);

  // Validate canonical Python gotchas
  const gotchasRaw = readJson(path.join(CONTENT_DIR, 'gotchas', 'python.json'));
  const gotchasResult = z.array(GotchaSchema).min(7).safeParse(gotchasRaw);
  if (!gotchasResult.success) {
    errors.push(`gotchas/python.json invalid: ${gotchasResult.error.message}`);
    fail(errors);
  }
  const gotchaIds = new Set(gotchasResult.data.map((g) => g.id));
  const requiredGotchas = [
    'deque-vs-list-pop0',
    'min-only-heapq',
    'floor-division-negative',
    'shallow-copy-2d-grid',
    'string-concatenation',
    'slicing-memory',
    'recursion-limit',
  ];
  for (const req of requiredGotchas) {
    if (!gotchaIds.has(req)) {
      errors.push(`Missing required Python DSA gotcha id "${req}" in content/gotchas/python.json`);
    }
  }

  // Load stages and build DAG map
  const stageLevelMap = new Map<string, { stageId: string; status: 'published' | 'planned'; prereqs: string[]; targetTotal: number; targetCore: number }>();
  let mainTargetTotal = 0;
  let mainTargetCore = 0;
  let mainLevelsCount = 0;
  let bonusLevelsCount = 0;

  for (const stageId of manifest.stages) {
    const stagePath = path.join(CONTENT_DIR, 'stages', `${stageId}.json`);
    if (!fs.existsSync(stagePath)) {
      errors.push(`Missing stage file: ${stagePath}`);
      continue;
    }
    const stageResult = StageSchema.safeParse(readJson(stagePath));
    if (!stageResult.success) {
      errors.push(`stages/${stageId}.json invalid: ${stageResult.error.message}`);
      continue;
    }
    const stage = stageResult.data;
    if (stage.id !== stageId) {
      errors.push(`Stage id mismatch in stages/${stageId}.json: got "${stage.id}"`);
    }
    let stageTargetSum = 0;
    let stageCoreSum = 0;
    for (const lvl of stage.levels) {
      if (stageLevelMap.has(lvl.slug)) {
        errors.push(`Duplicate level slug "${lvl.slug}" across stages.`);
      }
      stageLevelMap.set(lvl.slug, {
        stageId: stage.id,
        status: lvl.status,
        prereqs: lvl.prerequisites,
        targetTotal: lvl.targetTotal,
        targetCore: lvl.targetCore,
      });
      stageTargetSum += lvl.targetTotal;
      stageCoreSum += lvl.targetCore;
      if (stage.isBonusVault) {
        bonusLevelsCount += 1;
      } else {
        mainLevelsCount += 1;
      }
    }
    if (!stage.isBonusVault) {
      mainTargetTotal += stageTargetSum;
      mainTargetCore += stageCoreSum;
      if (stageTargetSum !== stage.targetProblems) {
        errors.push(`Stage "${stage.id}" targetProblems (${stage.targetProblems}) != sum of level targetTotal (${stageTargetSum})`);
      }
      if (stageCoreSum !== stage.targetCore) {
        errors.push(`Stage "${stage.id}" targetCore (${stage.targetCore}) != sum of level targetCore (${stageCoreSum})`);
      }
    }
  }

  if (mainLevelsCount !== manifest.targets.mainLevels) {
    errors.push(`Manifest targets.mainLevels (${manifest.targets.mainLevels}) != actual (${mainLevelsCount})`);
  }
  if (bonusLevelsCount !== manifest.targets.bonusVaultLevels) {
    errors.push(`Manifest targets.bonusVaultLevels (${manifest.targets.bonusVaultLevels}) != actual (${bonusLevelsCount})`);
  }
  if (mainTargetTotal !== manifest.targets.fullProblems) {
    errors.push(`Manifest targets.fullProblems (${manifest.targets.fullProblems}) != actual (${mainTargetTotal})`);
  }
  if (mainTargetCore !== manifest.targets.coreProblems) {
    errors.push(`Manifest targets.coreProblems (${manifest.targets.coreProblems}) != actual (${mainTargetCore})`);
  }

  // Validate DAG prerequisites exist and graph is acyclic (DFS 3-color)
  for (const [slug, meta] of stageLevelMap.entries()) {
    for (const prereq of meta.prereqs) {
      if (!stageLevelMap.has(prereq)) {
        errors.push(`Level "${slug}" references unknown prerequisite "${prereq}"`);
      }
    }
  }

  const color = new Map<string, 0 | 1 | 2>();
  const dfsCycle = (node: string, stack: string[]) => {
    const state = color.get(node) ?? 0;
    if (state === 1) {
      errors.push(`DAG cycle detected: ${[...stack, node].join(' -> ')}`);
      return;
    }
    if (state === 2) return;
    color.set(node, 1);
    const meta = stageLevelMap.get(node);
    if (meta) {
      for (const pre of meta.prereqs) {
        if (stageLevelMap.has(pre)) {
          dfsCycle(pre, [...stack, node]);
        }
      }
    }
    color.set(node, 2);
  };
  for (const slug of stageLevelMap.keys()) {
    if ((color.get(slug) ?? 0) === 0) {
      dfsCycle(slug, []);
    }
  }

  // Validate every published level directory
  const seenProblemIds = new Set<string>();
  const seenUrls = new Set<string>();
  let publishedLevels = 0;
  let totalAuthoredProblems = 0;
  let totalAuthoredCore = 0;
  let totalSolutionsVerified = 0;

  for (const [slug, meta] of stageLevelMap.entries()) {
    if (meta.status !== 'published') continue;
    publishedLevels += 1;

    const levelDir = path.join(CONTENT_DIR, 'levels', slug);
    const requiredFiles = ['level.json', 'guide.md', 'gotchas.md', 'problems.json'];
    for (const rf of requiredFiles) {
      const fullPath = path.join(levelDir, rf);
      if (!fs.existsSync(fullPath)) {
        errors.push(`Published level "${slug}" missing required file: ${rf}`);
      }
    }
    if (!fs.existsSync(path.join(levelDir, 'level.json'))) continue;

    const levelResult = LevelSchema.safeParse(readJson(path.join(levelDir, 'level.json')));
    if (!levelResult.success) {
      errors.push(`levels/${slug}/level.json invalid: ${levelResult.error.message}`);
      continue;
    }
    const level = levelResult.data;

    if (level.slug !== slug) {
      errors.push(`levels/${slug}/level.json slug mismatch: "${level.slug}"`);
    }
    if (level.stageId !== meta.stageId) {
      errors.push(`levels/${slug}/level.json stageId "${level.stageId}" != stage "${meta.stageId}"`);
    }
    if (JSON.stringify([...level.prerequisites].sort()) !== JSON.stringify([...meta.prereqs].sort())) {
      errors.push(`levels/${slug}/level.json prerequisites disagree with stages/${meta.stageId}.json`);
    }
    for (const gid of level.featuredGotchaIds) {
      if (!gotchaIds.has(gid)) {
        errors.push(`levels/${slug}/level.json references unknown gotchaId "${gid}"`);
      }
    }

    const guideContent = fs.readFileSync(path.join(levelDir, 'guide.md'), 'utf-8');
    if (guideContent.trim().length < 200) {
      errors.push(`levels/${slug}/guide.md is unexpectedly short (< 200 chars).`);
    }
    if (!guideContent.includes(`:::diagram ${level.visualDiagramId}`)) {
      errors.push(`levels/${slug}/guide.md missing ":::diagram ${level.visualDiagramId}" block.`);
    }

    const gotchasMd = fs.readFileSync(path.join(levelDir, 'gotchas.md'), 'utf-8');
    if (gotchasMd.trim().length < 100) {
      errors.push(`levels/${slug}/gotchas.md is unexpectedly short (< 100 chars).`);
    }

    const problemsResult = z.array(ProblemSchema).min(1).safeParse(readJson(path.join(levelDir, 'problems.json')));
    if (!problemsResult.success) {
      errors.push(`levels/${slug}/problems.json invalid: ${problemsResult.error.message}`);
      continue;
    }
    const problems = problemsResult.data;

    const bossProblems = problems.filter((p) => p.isBoss);
    if (slug === 'boss-gauntlet') {
      if (bossProblems.length === 0) {
        errors.push(`Level "${slug}" must have at least 1 Boss Fight problem.`);
      } else if (!bossProblems.some((p) => p.id === level.bossProblemId)) {
        errors.push(`Level "${slug}" bossProblemId "${level.bossProblemId}" must be marked isBoss: true.`);
      }
    } else if (bossProblems.length !== 1) {
      errors.push(`Level "${slug}" must have exactly 1 Boss Fight problem (found ${bossProblems.length}).`);
    } else if (bossProblems[0] && bossProblems[0].id !== level.bossProblemId) {
      errors.push(`Level "${slug}" bossProblemId "${level.bossProblemId}" != Boss problem "${bossProblems[0].id}".`);
    }

    const coreCount = problems.filter((p) => p.path === 'core').length;
    totalAuthoredProblems += problems.length;
    totalAuthoredCore += coreCount;

    if (problems.length !== meta.targetTotal) {
      errors.push(`Level "${slug}" problem count (${problems.length}) != stage targetTotal (${meta.targetTotal}).`);
    }
    if (coreCount !== meta.targetCore) {
      errors.push(`Level "${slug}" core count (${coreCount}) != stage targetCore (${meta.targetCore}).`);
    }

    for (const p of problems) {
      if (seenProblemIds.has(p.id)) {
        errors.push(`Duplicate problem id "${p.id}"`);
      }
      seenProblemIds.add(p.id);

      if (seenUrls.has(p.url)) {
        errors.push(`Duplicate problem URL "${p.url}" on problem "${p.id}"`);
      }
      seenUrls.add(p.url);

      let parsedUrl: URL;
      try {
        parsedUrl = new URL(p.url);
      } catch {
        errors.push(`Invalid URL on problem "${p.id}": ${p.url}`);
        continue;
      }
      if (parsedUrl.protocol !== 'https:') {
        errors.push(`Non-HTTPS URL on problem "${p.id}": ${p.url}`);
      }
      if (!allowedDomains.has(parsedUrl.hostname)) {
        errors.push(`Disallowed domain "${parsedUrl.hostname}" on problem "${p.id}". Allowed: ${[...allowedDomains].join(', ')}`);
      }
      for (const pat of PREMIUM_URL_PATTERNS) {
        if (pat.test(p.url)) {
          errors.push(`Premium/paywall URL detected on problem "${p.id}": ${p.url}`);
        }
      }

      // Verify all active language solutions exist on disk
      for (const lang of activeLanguages) {
        const ref = p.solutions[lang.id];
        if (!ref) {
          errors.push(`Problem "${p.id}" missing active language solution "${lang.id}".`);
          continue;
        }
        const expectedPrefix = `solutions/${lang.directory}/`;
        if (!ref.file.startsWith(expectedPrefix)) {
          errors.push(`Problem "${p.id}" solution "${lang.id}" must live under "${expectedPrefix}" (got "${ref.file}").`);
        }
        const solPath = path.join(levelDir, ref.file);
        if (!fs.existsSync(solPath)) {
          errors.push(`Missing solution file for "${p.id}": ${solPath}`);
          continue;
        }
        const solContent = fs.readFileSync(solPath, 'utf-8');
        if (solContent.trim().length < 20) {
          errors.push(`Solution file for "${p.id}" appears empty: ${solPath}`);
        }
        totalSolutionsVerified += 1;
      }
    }
  }

  // Ensure no orphan published level directories exist
  const levelsRoot = path.join(CONTENT_DIR, 'levels');
  if (fs.existsSync(levelsRoot)) {
    for (const dir of fs.readdirSync(levelsRoot)) {
      const stat = fs.statSync(path.join(levelsRoot, dir));
      if (!stat.isDirectory()) continue;
      const meta = stageLevelMap.get(dir);
      if (!meta) {
        errors.push(`Orphan level directory content/levels/${dir} is not registered in any stage JSON.`);
      } else if (meta.status !== 'published') {
        errors.push(`Level directory content/levels/${dir} exists but stage status is "${meta.status}".`);
      }
    }
  }

  if (errors.length > 0) {
    fail(errors);
  }

  console.log('✅ Content validation passed!');
  console.log(`   • Stages: ${manifest.stages.length} (${mainLevelsCount} main levels + ${bonusLevelsCount} bonus vault levels, acyclic DAG)`);
  console.log(`   • Published levels: ${publishedLevels}`);
  console.log(`   • Authored problems: ${totalAuthoredProblems} (${totalAuthoredCore} Core / ${totalAuthoredProblems} Full)`);
  console.log(`   • Full roadmap targets: ${manifest.targets.coreProblems} Core / ${manifest.targets.fullProblems} Full`);
  console.log(`   • Verified free URLs & solution files: ${totalSolutionsVerified}`);
}

main();
