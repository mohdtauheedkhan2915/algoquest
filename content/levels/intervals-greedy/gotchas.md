# Level Gotchas: Intervals & Greedy

## 1. Sorting Tuples by `x[1]` vs Default Lexicographic Sort
`intervals.sort()` sorts by `(x[0], x[1])` — **start first**, which breaks Activity Selection (`[[1, 100], [2, 3], [4, 5]]`). Always pass `key=lambda x: x[1]` explicitly when scheduling or bursting balloons.

## 2. Touching Endpoints: `<` vs `<=`
- **Merge Intervals (LC 56):** `[1, 4]` and `[4, 5]` **do** merge → `s <= prev_end`.
- **Non-overlapping Intervals (LC 435) & Movie Festival (CSES 1629):** `[1, 2]` and `[2, 3]` are **disjoint** → `s >= prev_end` keeps both.
- **Burst Balloons (LC 452):** One arrow at `x = 2` bursts both `[1, 2]` and `[2, 3]` → only shoot a new arrow when `s > arrow_x`.

## 3. Mutating Input Nested Lists
In LC 56, writing `merged.append(interval)` aliases the caller's inner list, so `merged[-1][1] = ...` mutates the original input. Prefer `merged.append([s, e])` (copying 2 ints is O(1)).

## 4. `defaultdict(int)` vs `Counter` for Greedy Grouping
In LC 846 (*Hand of Straights*), iterate over `sorted(counts)` and consume `cnt = counts[card]` copies of `[card, card+1, ..., card+groupSize-1]` at once — calling `counts[c]` on missing keys in a `Counter` safely returns `0`, avoiding `KeyError` and reducing repeated passes.

## 5. Never Use `float("inf")` Incorrectly With Negative Intervals
Intervals in LC 452 can have coordinates near `-2**31`. Initialize `arrow = intervals[0][1]` and `arrows = 1` instead of `0` so negative x-values never misbehave.
