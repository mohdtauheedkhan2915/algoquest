# Binary Search — 1-Page Mental Model

Binary search is **NOT** just "find a number in a sorted list." It is the art of halving **any** monotonic search space `[lo, hi]` where a boolean predicate `ok(x)` transitions once from `False → True` (or `True → False`).

:::diagram binary-search

## The One Universal Template (`First True`)

Stop memorizing five fragile `lo <= hi` vs `mid - 1` vs `mid + 1` variations. Maintain one rock-solid invariant:

- **Invariant:** The answer always lies inside `[lo, hi]`, and `ok(hi)` is guaranteed `True`.
- Loop condition: `while lo < hi:` (terminates strictly at `lo == hi`!).
- Midpoint: `mid = lo + (hi - lo) // 2` (rounds **down**, so when `lo + 1 == hi`, `mid == lo`).
- Update rule:
  - If `ok(mid)` is `True` → `hi = mid` (shrink from right, keep `mid`).
  - If `ok(mid)` is `False` → `lo = mid + 1` (discard `mid`, guaranteed impossible).

```python
def first_true(lo: int, hi: int, ok) -> int:
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if ok(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo
```

## Finding Your Exact Pattern in 10 Seconds

| Problem Clue | Search Space | Monotonic `ok(mid)` |
| --- | --- | --- |
| Exact index in sorted array | `[0, len(nums) - 1]` | Classic 3-way compare or `bisect_left` |
| First / last occurrence | `[0, len(nums)]` | `nums[i] >= target` / `nums[i] > target` |
| Sorted rotated array | `[0, len(nums) - 1]` | Compare `nums[mid]` with `nums[hi]` (or check sorted half) |
| *"Minimum speed / time / capacity to finish..."* | `[min_possible, max_possible]` | Greedy feasibility: *"Can we finish within `mid`?"* |
| *"Minimize the maximum subarray sum"* | `[max(nums), sum(nums)]` | *"Can we split into ≤ k pieces each ≤ `mid`?"* |

> [!TIP]
> **Python Ceiling Division Without Floats:** In *Koko Eating Bananas* or *Factory Machines*, compute `ceil(p / speed)` using `(p + speed - 1) // speed`—exact integer arithmetic with zero float rounding bugs!

## Readiness Gate

Clear the **untagged Boss Fight** at the bottom of this level—it gives you no pattern hint, asks for an optimal partition under `N ≤ 2×10⁵`, and expects you to recognize the monotonic feasibility check on your own.
