# Stacks & Queues — 1-Page Mental Model

Whenever a problem says **"match the most recent opener"**, **"nearest smaller element to the left"**, or **"wait until a warmer day"**, think **stack**. Whenever it needs **FIFO ordering** (BFS, sliding window max), think **`collections.deque`**—never `list.pop(0)`.

:::diagram logic-budget

## The Three Stack Archetypes

1. **Matching / Evaluation Stack:** Push openers or operands, pop when encountering closers or operators (*Valid Parentheses*, *Evaluate RPN*).
2. **Augmented State Stack:** Store `(value, running_min)` pairs so `getMin()` stays strict `O(1)` (*Min Stack*).
3. **Monotonic Stack (store indices!):** Maintain strictly increasing or decreasing values inside the stack. Each element enters once and leaves once → **`O(N)` total**, solving *Daily Temperatures*, *Nearest Smaller Values*, and *Largest Rectangle in Histogram*!

## Quick Reference

| Operation | Tool | Time |
| --- | --- | --- |
| LIFO stack push/pop | `list.append()` / `list.pop()` | O(1) amortized |
| FIFO queue push/pop | `deque.append()` / `deque.popleft()` | O(1) |
| Wrong FIFO pop | `list.pop(0)` | **O(n) — TLE trap!** |
| Truncated negative div | `abs(a) // abs(b)` with sign fix | Exact int (no float loss) |

> [!TIP]
> **Histogram Sentinel Trick:** Append a virtual height `0` (or iterate `i` up to `len(heights)`) so every remaining bar on the monotonic stack automatically flushes and computes its maximum rectangle width cleanly!
