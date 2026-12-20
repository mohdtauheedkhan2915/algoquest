export interface LanguageSpec {
  id: string;
  label: string;
  extension: string;
  directory: string;
  status: 'active' | 'planned';
  highlight: string;
}

export interface Manifest {
  schemaVersion: number;
  appName: string;
  tagline: string;
  defaultLanguage: string;
  languages: LanguageSpec[];
  stages: string[];
  allowedFreeDomains: string[];
  targets: {
    coreProblems: number;
    fullProblems: number;
    mainLevels: number;
    bonusVaultLevels: number;
  };
}

export interface GotchaItem {
  id: string;
  title: string;
  severity: 'critical' | 'high' | 'medium';
  category: string;
  summary: string;
  trap: string;
  fix: string;
  ruleOfThumb: string;
}

export interface StageLevelStub {
  slug: string;
  title: string;
  status: 'published' | 'planned';
  targetTotal: number;
  targetCore: number;
  prerequisites: string[];
  summary: string;
}

export interface Stage {
  id: string;
  order: number;
  title: string;
  shortTitle: string;
  description: string;
  targetProblems: number;
  targetCore: number;
  isBonusVault: boolean;
  scopeNotice?: string;
  levels: StageLevelStub[];
}

export interface SolutionRef {
  file: string;
  time: string;
  space: string;
  note: string;
}

export interface Problem {
  id: string;
  order: number;
  title: string;
  platform: 'HackerRank' | 'AtCoder' | 'CSES' | 'LeetCode';
  difficulty: 'Warmup' | 'Easy' | 'Medium' | 'Hard';
  url: string;
  path: 'core' | 'full';
  isBoss: boolean;
  patterns: string[];
  whyThisProblem: string;
  hints: {
    observation: string;
    pattern: string;
    complexity: string;
  };
  solutions: Record<string, SolutionRef>;
}

export interface LevelMeta {
  slug: string;
  stageId: string;
  order: number;
  title: string;
  subtitle: string;
  status: 'published' | 'planned';
  estimatedHours: number;
  prerequisites: string[];
  visualDiagramId: string;
  bossProblemId: string;
  bossTimeLimitMinutes: number;
  featuredGotchaIds: string[];
  dailyConcept: {
    title: string;
    summary: string;
    snippet: string;
  };
  patterns: string[];
}

export interface LoadedProblem extends Problem {
  levelSlug: string;
  levelTitle: string;
  stageId: string;
  stageTitle: string;
  bossTimeLimitMinutes: number;
  solutionSources: Record<string, string>;
}

export interface LoadedLevel extends LevelMeta {
  guideMd: string;
  gotchasMd: string;
  problems: LoadedProblem[];
}
