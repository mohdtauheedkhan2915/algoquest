# DP (1D, 2D, Knapsack, LIS) — 1-Page Mental Model

Dynamic Programming is just **caching overlapping subproblems**. Stop hunting for clever formulas—master the **4 core DP families** that cover 90%+ of SWE interviews.

:::diagram logic-budget

## The 4 Core DP Families

| Family | State `dp[...]` | Key Loop Trick |
| --- | --- | --- |
| **1D Linear** (`lc-70`, `lc-198`) | Best answer for prefix `0..i` | Often compresses to two variables `prev2, prev1`! |
| **Unbounded Knapsack** (`lc-322`, `cses-1634`) | Min coins / ways to form sum `s` | Iterate `s` **forward** (coins reusable!) |
| **0/1 Knapsack** (`lc-416`, `cses-1158`) | Best value / reachable sum using items `0..i` | Iterate capacity **backward** in 1D (each item once!) |
| **2D Strings / Grid** (`lc-62`, `lc-1143`, `lc-72`) | Answer on prefixes `a[:i]`, `b[:j]` | Pad row 0 and col 0 as base cases; use list comprehension! |
| **Patience Sorting LIS** (`lc-300`, `cses-1145`) | `tails[k]` = smallest end of increasing subseq of length `k+1` | Binary search via `bisect_left` → `O(N log N)`! |

> [!TIP]
> **Coin Combinations Order Trick (CSES classic!):**
> - **Combinations** (order doesn't matter): outer loop over `coins`, inner loop over `amount`!
> - **Permutations** (order matters): outer loop over `amount`, inner loop over `coins`!
