# Built-ins, Constraints & Big-O — 1-Page Mental Model

Before jumping into Stage 1 patterns, train the habit of **reading `N` first** and matching it to the right Python built-in—`sort()`, `set()`, `Counter()`, and `"".join()`. In CPython, built-in C loops run 10–30× faster than equivalent pure-Python loops.

:::diagram logic-budget

## Turning Constraints Into Architecture

- **Drop one nested loop with algebra** (*Otoshidama*): `c = n - a - b` turns `O(N³)` (`8 × 10⁹`, TLE!) into `O(N²)` (`4 × 10⁶`, instant!).
- **Match prefixes from the back when forward choices are ambiguous** (*Daydream*): `"dream"` vs `"dreamer"` collides from the left, yet is 100% unique from the right!
- **Prefer sorting over Python `dict`/`set` when facing adversarial integer inputs on CP judges** (*Distinct Numbers* on CSES!). Sorting avoids hash-collision worst cases.
- **Model intervals as `(+1, -1)` events** (*Restaurant Customers*): one sort + one scan solves peak overlap cleanly.

## High-Leverage Python Built-ins

| Need | Built-in | Cost |
| --- | --- | --- |
| Count frequencies | `collections.Counter(s)` | O(n) |
| Sort by custom rule | `arr.sort(key=lambda x: ...)` | O(n log n) in C |
| Join many strings | `"".join(parts)` | O(total chars) |
| Reverse string/list | `s[::-1]` (one-time copy) | O(n) |
| Unique values | `len(set(arr))` (or sort & count changes) | O(n) / O(n log n) |

> [!WARNING]
> **CSES Anti-Hash Note:** On CSES *Distinct Numbers*, plain `len(set(nums))` can occasionally hit adversarial hash collisions in older CPython tests. Sorting `nums.sort()` and counting adjacent changes (`nums[i] != nums[i-1]`) is rock-solid!
