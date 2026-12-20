# AlgoQuest

A **$0/month, free, static, local-first** gamified DSA mastery web app that takes learners from *"Hello World"* to job-ready interviews with light-CP rigor—avoiding both shallow cheat sheets and bloated 450-problem lists.

- **No auth, no backend/DB, no monetization, no in-browser code judge.**
- **Strictly free external problem links:** AtCoder ABC, HackerRank, and CSES for Stage 0 warmups; free LeetCode and CSES for Stages 1–2. Zero Premium links (enforced by CI validator).
- **Python 3–first instruction:** 1-page interactive visual mental models, a dedicated **Python DSA Gotchas** card covering all 7 canonical traps (`deque` vs `list.pop(0)`, min-only `heapq`, `[[0]*m]*n` shared rows, negative `//`, string `+=` concatenation, slicing copies, recursion limit), spoiler-safe 3-step hint ladders (`Observation → Pattern/Data Structure → Target Time/Space`), 1-sentence `whyThisProblem` notes, and spoiler-locked canonical solutions under `solutions/python/`.
- **Multi-language ready:** Adding one optional second language later (**C++20** for light-CP/systems, **Java** for enterprise/campus placements, or **JS/TS** for web) only requires dropping files under `content/levels/<slug>/solutions/<lang>/` and registering it as `"status": "active"` in `content/manifest.json`—zero refactoring.
- **4-state mastery + SM-2 lite spaced repetition:**
  - `Solved Alone` → ~14–21d review (full mastery credit)
  - `Solved w/ Hint` → ~5d review (assisted credit)
  - `Read Editorial` → ~2d review (**no mastery credit yet**)
  - `Revisit Later` → ~1d review (re-queued)
- **DAG unlock gates tied to untagged Boss Fights** (with optional countdown timer and a Mentor Override toggle).
- **5 focused screens:** Today's Quest, Skill Tree (with collapsed Stage 3 Optional Bonus Vault marked beyond SWE scope), Level Guide, Problem Focus Drawer, and Progress & Backup (versioned `localStorage` + 1-click JSON Export/Import).

## Current Vertical Slice Status

The full app shell, full 16-level + 4-bonus-vault DAG roadmap, schema validator, pytest harness, and GitHub Actions CI are live with **3 complete end-to-end vertical-slice levels** (27 verified free problems: 18 Core / 27 Full, 27 tested Python 3 solutions):

1. **Stage 0 · Hello World & Logic** (`hello-world-logic`) — 9 problems (6 Core / 9 Full, Boss: CSES *Missing Number*)
2. **Stage 1 · Hashing & Prefix Sums** (`hashing-prefix-sums`) — 9 problems (6 Core / 9 Full, Boss: LeetCode 128 *Longest Consecutive Sequence*)
3. **Stage 1 · Binary Search (incl. On Answer)** (`binary-search`) — 9 problems (6 Core / 9 Full, Boss: CSES *Array Division*)

## Repository Architecture

Curriculum content is completely decoupled from application code:

```text
content/
  manifest.json            # App metadata, language registry, URL allowlist, roadmap targets
  gotchas/python.json      # 6 canonical Python DSA gotchas
  stages/stage-{0..3}.json # 16 main levels (~82 Core / 140 Full) + Stage 3 Bonus Vault
  levels/<slug>/
    level.json             # Metadata, DAG prerequisites, daily concept, Boss Fight config
    guide.md               # 1-page visual mental model (embeds :::diagram <id>)
    gotchas.md             # Level-specific Python traps
    problems.json          # Free problem list with whyThisProblem, 3-step hints, solution refs
    solutions/python/*.py  # Canonical Python 3 solutions (stdlib only, pytest-verified)
scripts/
  validate-content.ts      # Zod schema, DAG cycle, URL allowlist, Boss & solution checks
  test-solutions.py        # pytest harness verifying every solution under solutions/python/
src/                       # React + Vite + TypeScript + Tailwind CSS UI
```

## Local Development & Verification

```bash
npm install
npm run dev              # Local Vite server
npm run validate         # Schema, DAG acyclicity, free URL & solution file checks
npm run check:links      # Live HTTP check across all external problem URLs (warns on WAF 403/429)
npm run test:solutions   # Direct Python verification (also runs with: pytest scripts/test-solutions.py -v)
npm run typecheck        # Strict TypeScript check
npm run build            # Static production bundle -> dist/
npm run check            # Runs validate + test:solutions + typecheck + build
```

## Beginner Usability Test Protocol (Before Expanding to ~12 Remaining Levels)

Test the 3-level vertical slice with 2–3 real beginners (observe silently before helping):
1. **First 60 seconds:** Do they immediately understand what to click on *Today's Quest* without instructions?
2. **External link + rating loop:** Can they open a free problem, reveal Hints 1 → 2 → 3 in order, unlock the Python solution only after trying, and pick the honest mastery rating (`Alone` / `w/ Hint` / `Editorial` / `Revisit`)?
3. **Boss Fight clarity:** Do they understand why pattern tags are hidden on the end-of-level Boss Fight and how clearing it unlocks downstream levels in *Skill Tree*?
4. **Gotchas & diagrams:** Which of the 7 Python Gotchas or 3 visual diagrams actually clicked vs felt dense?
5. **Backup trust:** Can they export and re-import their JSON snapshot on *Progress & Backup*?

## Adding New Content

- **Add a remaining level:** Create `content/levels/<slug>/` matching the layout above, flip `"status": "published"` in `content/stages/stage-*.json`, add unit tests to `scripts/test-solutions.py`, and run `npm run check`. The app automatically discovers it via `import.meta.glob`.
- **Add C++20 solutions:** Place `.cpp` files under `content/levels/<slug>/solutions/cpp/`, add `"cpp"` entries inside `problems.json`, and flip `"cpp"` to `"status": "active"` in `content/manifest.json`.
