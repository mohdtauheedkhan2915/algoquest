import fs from 'node:fs';
import path from 'node:path';

interface ProblemEntry {
  id: string;
  title: string;
  platform: string;
  url: string;
}

const LEVELS_DIR = path.resolve(process.cwd(), 'content', 'levels');
const PREMIUM_PATTERNS = [/\/subscribe/i, /premium/i, /paywall/i];
const USER_AGENT =
  'Mozilla/5.0 (compatible; AlgoQuestLinkChecker/1.0; +https://github.com/mohdtauheedkhan2915/algoquest)';

function collectProblems(): ProblemEntry[] {
  const results: ProblemEntry[] = [];
  for (const slug of fs.readdirSync(LEVELS_DIR)) {
    const pfile = path.join(LEVELS_DIR, slug, 'problems.json');
    if (!fs.existsSync(pfile)) continue;
    const raw = JSON.parse(fs.readFileSync(pfile, 'utf-8')) as ProblemEntry[];
    for (const p of raw) {
      results.push({ id: p.id, title: p.title, platform: p.platform, url: p.url });
    }
  }
  return results;
}

function extractLeetCodeSlug(url: string): string | null {
  const m = url.match(/^https:\/\/leetcode\.com\/problems\/([^/?#]+)/);
  return m?.[1] ?? null;
}

async function probeLeetCodeFreeStatus(slug: string): Promise<{
  status: 'ok' | 'waf-protected' | 'broken';
  detail: string;
}> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    const res = await fetch('https://leetcode.com/graphql', {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': USER_AGENT,
        Referer: `https://leetcode.com/problems/${slug}/`,
      },
      body: JSON.stringify({
        query: 'query questionMeta($titleSlug: String!) { question(titleSlug: $titleSlug) { questionFrontendId title isPaidOnly } }',
        variables: { titleSlug: slug },
      }),
    });

    if (res.status === 403 || res.status === 429) {
      return {
        status: 'waf-protected',
        detail: `GraphQL HTTP ${res.status} (Cloudflare/WAF challenge on automated runner)`,
      };
    }
    if (!res.ok) {
      return { status: 'broken', detail: `GraphQL HTTP ${res.status}` };
    }
    const payload = (await res.json()) as {
      data?: { question?: { questionFrontendId?: string; title?: string; isPaidOnly?: boolean } | null };
    };
    const q = payload.data?.question;
    if (!q) {
      return { status: 'broken', detail: `LeetCode slug "${slug}" not found` };
    }
    if (q.isPaidOnly) {
      return { status: 'broken', detail: `LeetCode problem "${slug}" (${q.title}) is PREMIUM (isPaidOnly=true)!` };
    }
    return {
      status: 'ok',
      detail: `LeetCode #${q.questionFrontendId} "${q.title}" (isPaidOnly=false)`,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { status: 'broken', detail: `GraphQL fetch error: ${message}` };
  } finally {
    clearTimeout(timeout);
  }
}

async function probeUrl(entry: ProblemEntry): Promise<{
  status: 'ok' | 'waf-protected' | 'broken';
  detail: string;
}> {
  if (entry.platform === 'LeetCode') {
    const slug = extractLeetCodeSlug(entry.url);
    if (slug) {
      return probeLeetCodeFreeStatus(slug);
    }
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  try {
    let res = await fetch(entry.url, {
      method: 'HEAD',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'User-Agent': USER_AGENT },
    });
    if (res.status === 405 || res.status === 400) {
      res = await fetch(entry.url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: { 'User-Agent': USER_AGENT },
      });
    }

    for (const pat of PREMIUM_PATTERNS) {
      if (pat.test(res.url)) {
        return { status: 'broken', detail: `Redirected to paywall URL: ${res.url}` };
      }
    }

    if (res.ok || (res.status >= 300 && res.status < 400)) {
      return { status: 'ok', detail: `HTTP ${res.status}` };
    }
    if (res.status === 403 || res.status === 429) {
      return {
        status: 'waf-protected',
        detail: `HTTP ${res.status} (bot/WAF challenge on automated runner; verify manually if needed)`,
      };
    }
    return { status: 'broken', detail: `HTTP ${res.status} (${res.url})` };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { status: 'broken', detail: `Fetch error: ${message}` };
  } finally {
    clearTimeout(timeout);
  }
}

async function main() {
  const problems = collectProblems();
  console.log(`Checking ${problems.length} external problem URLs...\n`);

  let okCount = 0;
  let wafCount = 0;
  const broken: { entry: ProblemEntry; detail: string }[] = [];

  for (const entry of problems) {
    const outcome = await probeUrl(entry);
    if (outcome.status === 'ok') {
      okCount += 1;
      console.log(`  OK    [${entry.platform}] ${entry.id} -> ${outcome.detail}`);
    } else if (outcome.status === 'waf-protected') {
      wafCount += 1;
      console.log(`  WARN  [${entry.platform}] ${entry.id} -> ${outcome.detail}`);
    } else {
      broken.push({ entry, detail: outcome.detail });
      console.error(`  FAIL  [${entry.platform}] ${entry.id} -> ${outcome.detail}`);
    }
  }

  console.log(`\nSummary: ${okCount} OK, ${wafCount} WAF-protected, ${broken.length} broken.`);
  if (broken.length > 0) {
    console.error('\n❌ Broken or paywalled links detected.');
    process.exit(1);
  }
  console.log('✅ Link check passed (zero broken or paywalled URLs).');
}

void main();
