# Hashing & Prefix Sums — 1-Page Mental Model

When a naive double loop checks *"for every pair `(l, r)`"*, you're almost always re-computing work you already walked past. **Hashing** remembers individual values in $O(1)$ average time; **Prefix Sums** compress every range sum `[l, r]` into the difference of two snapshots.

:::diagram prefix-sum

## Two Core Invariants

### 1. Complement Lookup (Hash Set / Map)
Instead of scanning backwards for `target - x`, keep a map of every past element as you iterate left-to-right.

```python
seen: dict[int, int] = {}
for i, x in enumerate(nums):
    need = target - x
    if need in seen:
        return [seen[need], i]
    seen[x] = i
```

### 2. 1-Indexed Prefix Sum Array
Pad index `0` with `0` (`pref[0] = 0`). Then `pref[i]` is the sum of the first `i` elements, and **any** inclusive range `[l, r]` (0-indexed) has sum `pref[r + 1] - pref[l]` with zero boundary `if l == 0` branches!

- Combine with a frequency map (`counts = {0: 1}`) whenever the array contains **negative numbers or zeros**—that's where sliding window breaks!
- Combine with `% n` whenever a problem asks for *"divisible by `k`"*—in Python, `-1 % 5 == 4` is already non-negative!

## Choosing the Right Variant

| Problem Clue | Reach For | Why |
| --- | --- | --- |
| *"Any duplicate?" / "Contains x?"* | `set` | Pure membership in O(1) avg |
| *"Count / match frequencies"* | `dict` / `collections.Counter` | Maps each item or tuple key to its count |
| *"Q static range sum queries"* | 1-indexed `prefix[]` | O(N) build, O(1) per query |
| *"Count subarrays summing to K (with negatives)"* | `prefix` + `dict` seeded `{0: 1}` | Handles sign flips where two pointers fail |
| *"Subarray sum divisible by K"* | `prefix % k` + `dict` seeded `{0: 1}` | Equal remainders ⇒ difference is a multiple of K |
| *"Exclude index i without division"* | Prefix + suffix accumulators | Avoids divide-by-zero edge cases |

> [!WARNING]
> **Light-CP Gotcha (Anti-Hash Tests):** On Codeforces, adversaries can craft integer inputs that collide in CPython's `dict`/`set` (turning O(N) into O(N²)!). If you ever face anti-hash tests with integer keys, XOR keys with a random 64-bit mask (`x ^ RANDOM_SALT`). LeetCode and CSES standard tests pass cleanly, though keeping `RANDOM_SALT` in mind is a great CP edge.

## Readiness Gate

Clear the **untagged Boss Fight** at the bottom of this level to prove you can spot a hidden O(N) hash-set invariant without anyone telling you the pattern!
