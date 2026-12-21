# Intervals & Greedy Invariants

A greedy algorithm works **only** when you can state a one-sentence **exchange argument**: *"Replacing the optimal solution's next choice with my greedy choice cannot make the answer worse."* Without that invariant, you are guessing — switch to DP.

:::diagram logic-budget

## The Three Core Templates

### 1. Sort by Start — Merge / Insert Intervals
Use when combining touching or overlapping intervals into disjoint spans:
```python
intervals.sort(key=lambda x: x[0])
merged = [intervals[0]]
for s, e in intervals[1:]:
    if s <= merged[-1][1]:
        merged[-1][1] = max(merged[-1][1], e)
    else:
        merged.append([s, e])
```

### 2. Sort by End — Maximum Non-Overlapping / Min Arrows
Always keep the interval finishing earliest so remaining free time is strictly maximized:
```python
intervals.sort(key=lambda x: x[1])
count, end = 0, float("-inf")
for s, e in intervals:
    if s >= end:       # strict > for shared-endpoint balloons (LC 452)
        count += 1
        end = e
```
- **LC 435 (Min Removals):** `len(intervals) - max_non_overlapping`.
- **LC 452 (Min Arrows):** Arrow at `end` bursts every interval with `s <= end`.

### 3. Single-Pass Greedy Reset (Kadane / Gas Station)
When a running prefix drops below its floor (`< 0`), no subarray starting inside that prefix can improve a future suffix — reset the prefix and advance the start index.

| Signal in prompt | Sort / invariant | Pattern |
|---|---|---|
| "merge overlapping ranges" | `key=lambda x: x[0]` | Merge Intervals |
| "max non-overlapping / min removals" | `key=lambda x: x[1]` | Activity Selection |
| "minimum jumps / can reach end" | maintain `farthest` | BFS-level greedy |
| "circular start index with gain/cost" | global sum `>= 0` + reset when `tank < 0` | Gas Station |
| "partition so letters don't repeat" | track `last_idx[ch]` | Expand `end` boundary |

## Self-Check Before Coding
1. Try a counterexample where greedy fails (e.g. coins `[1, 3, 4]` for target `6` — that needs DP, not greedy!).
2. Check whether touching endpoints `[1, 2]` and `[2, 3]` count as overlapping (`<=` vs `<`).
3. Verify you do **not** slice arrays inside greedy loops (`intervals[1:]` copies O(n) — acceptable once, bad inside nested loops).
