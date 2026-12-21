# AlgoQuest

A **$0/month, free, static, local-first** gamified DSA mastery web app that takes learners from *"Hello World"* to job-ready interviews with light-CP rigor—avoiding both shallow cheat sheets and bloated 450-problem lists.

- **No auth, no backend/DB, no monetization, no in-browser code judge.**
- **Strictly free external problem links:** 136 free LeetCode + 4 GeeksforGeeks Practice problems (`140` total: `82` Core / `140` Full). Zero Premium links (enforced by CI validator + live GraphQL check).
- **Python 3–first instruction:** 1-page interactive visual mental models, a dedicated **Python DSA Gotchas** card covering all 7 canonical traps (`deque` vs `list.pop(0)`, min-only `heapq`, `[[0]*m]*n` shared rows, negative `//`, string `+=` concatenation, slicing copies, recursion limit), spoiler-safe 3-step hint ladders (`Observation → Pattern/Data Structure → Target Time/Space`), 1-sentence `whyThisProblem` notes, and spoiler-locked canonical solutions under `solutions/python/`.
- **Multi-language ready:** Adding one optional second language later (**C++20** for light-CP/systems, **Java** for enterprise/campus placements, or **JS/TS** for web) only requires dropping files under `content/levels/<slug>/solutions/<lang>/` and registering it as `"status": "active"` in `content/manifest.json`—zero refactoring.
- **4-state mastery + SM-2 lite spaced repetition:**
  - `Solved Alone` → ~14–21d review (full mastery credit)
  - `Solved w/ Hint` → ~5d review (assisted credit)
  - `Read Editorial` → ~2d review (**no mastery credit yet**)
  - `Revisit Later` → ~1d review (re-queued)
- **DAG unlock gates tied to untagged Boss Fights** (open by default so you can jump to any topic immediately, with a toggle to turn strict Boss Fight gating back on + optional countdown timer).
- **Minimal daily controls:** Daily problem goal selector (`1 | 2 | 3`) in Today's Quest and a search/filter bar (search text, difficulty, platform, mastery status) on the DSA Sheet.
- **5 focused screens:** Today's Quest, Skill Tree / DSA Sheet (with collapsed Stage 3 Optional Bonus Vault marked beyond SWE scope), Level Guide, Problem Focus Drawer, and Progress & Backup (versioned `localStorage` + 1-click JSON Export/Import).

## Curriculum Status

All **16/16 main levels** are published and tested (**140 verified free problems — LeetCode & GeeksforGeeks only**: **82 Core / 140 Full**, 140 Python 3 solutions verified by unit tests and live link/GraphQL free-tier checks):

- **Stage 0 · Foundations (3 levels, 25 Full / 16 Core):** `hello-world-logic`, `arrays-strings-sim`, `builtins-constraints-bigo`
- **Stage 1 · Core Patterns (10 levels, 80 Full / 49 Core):** `hashing-prefix-sums`, `two-pointers-sliding-window`, `binary-search`, `stacks-queues`, `linked-lists`, `recursion-backtracking`, `trees-bst`, `heaps-priority-queues`, `graphs-core`, `dynamic-programming`
- **Stage 2 · Job-Ready Edge (3 levels, 35 Full / 17 Core):** `intervals-greedy`, `tries-bits-math`, `boss-gauntlet` (13 untagged 45-min mixed Boss Fights)
- **Stage 3 · Optional Bonus Vault (collapsed, beyond standard SWE scope):** `range-queries`, `advanced-strings`, `advanced-dp`, `network-flows`

## Repository Architecture

Curriculum content is completely decoupled from application code:

```text
content/
  manifest.json            # App metadata, language registry, URL allowlist, roadmap targets
  gotchas/python.json      # 7 canonical Python DSA gotchas
  stages/stage-{0..3}.json # 16 main levels (82 Core / 140 Full) + Stage 3 Bonus Vault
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
npm run check            # Runs validate + test:unit + test:solutions + typecheck + build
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
