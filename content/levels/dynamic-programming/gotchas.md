# Level-Specific Python Gotchas

### 1. Never initialize 2D DP tables with `[[0] * (n + 1)] * (m + 1)`
Every row aliases the same list! Updating `dp[1][2]` silently corrupts `dp[2][2]`, `dp[3][2]`, etc. Always use `[[0] * (n + 1) for _ in range(m + 1)]`.

### 2. Forward vs backward loop in 1D Knapsack
Iterating capacity **forward** (`for w in range(weight, cap + 1)`) allows picking the same item multiple times (Unbounded). For **0/1 Knapsack** (*Partition Equal Subset Sum*, *Book Shop*), iterate **backward** (`for w in range(cap, weight - 1, -1)`).

### 3. `@lru_cache` / `cache` recursion limit on CSES
Top-down memoization hits `RecursionError` at `N = 10⁶` in *Minimizing Coins*. Always write bottom-up tabulation for 1D DP on CP judges!
