# Two Pointers & Sliding Window — 1-Page Mental Model

Both techniques turn nested `O(N²)` scans over pairs or contiguous subarrays into **`O(N)` single passes** by ensuring each pointer moves in only one direction (`l` and `r` each cross the array at most once → `≤ 2N` steps total).

:::diagram prefix-sum

## Choosing the Right Pointer Shape

| Problem Clue | Shape | Why It Works |
| --- | --- | --- |
| Palindrome or sorted pair sum | Opposite ends (`l = 0, r = n - 1`) | Sum increases on `l += 1`, decreases on `r -= 1` |
| Unique triplets summing to 0 | Fix `i` + opposite ends | Sort once, skip duplicate values explicitly |
| Longest valid subarray/substring | Variable sliding window | Expand `r`, shrink `l` while invariant breaks |
| Shortest subarray covering target | Variable shrink window | Expand `r` until satisfied, then shrink `l` while STILL satisfied |
| Negative numbers in subarray sum? | **STOP! Use Prefix + Hash** | Negatives break monotonicity of window sums |

## Canonical Variable Window Template

```python
left = 0
state = {}
best = 0
for right, ch in enumerate(s):
    # 1. Include s[right]
    while not valid(state):
        # 2. Remove s[left]
        left += 1
    # 3. Record answer using current valid window [left, right]
    best = max(best, right - left + 1)
```

> [!WARNING]
> **Slicing Trap:** Never pass `s[left:right+1]` inside the loop to inspect or check the window—that silently turns an `O(N)` sliding window into `O(N²)`. Store indices `(best_l, best_r)` and slice **once** at the very end!
