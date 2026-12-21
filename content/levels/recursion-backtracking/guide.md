# Recursion & Backtracking — 1-Page Mental Model

Backtracking is just **DFS over a decision tree**. Draw the tree first (choices per branch + base case), verify the branching factor fits `N ≤ 15–20`, and follow the **choose → explore → unchoose** rhythm strictly.

:::diagram logic-budget

## The Universal Backtracking Skeleton

```python
def solve(nums):
    ans = []
    path = []

    def dfs(start: int) -> None:
        if is_complete(path):
            ans.append(path.copy())  # Crucial: snapshot!
            return
        for i in range(start, len(nums)):
            if should_prune(i):
                continue
            path.append(nums[i])     # 1. Choose
            dfs(next_start(i))       # 2. Explore
            path.pop()               # 3. Unchoose

    dfs(0)
    return ans
```

## Subsets vs Combinations vs Permutations

| Problem | Next Recursive Index | Duplicate Guard |
| --- | --- | --- |
| **Subsets** (`lc-78`) | `i + 1` (record `path.copy()` at every node) | Distinct inputs |
| **Combination Sum** (`lc-39`) | `i` (reuse allowed!) | Sort & `break` when `nums[i] > rem` |
| **Permutations** (`lc-46`) | All unused indices (`used` bool array) | Order matters |
| **N-Queens** (`lc-51`) | Row-by-row `r + 1` | `O(1)` sets: `cols`, `r - c`, `r + c` |

> [!WARNING]
> **Mutable Snapshot Trap:** Writing `ans.append(path)` instead of `ans.append(path.copy())` leaves `ans` full of empty `[]` lists after backtracking pops everything!
