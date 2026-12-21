# Arrays, Strings & Simulation — 1-Page Mental Model

Most early bugs in Python aren't algorithmic—they're **index off-by-ones**, **accidental O(N²) string copying**, or **aliased 2D grids**. This level trains calm, single-pass state tracking across arrays and strings.

:::diagram logic-budget

## The Three Simulation Habits

1. **Track running state instead of slicing.** To measure the longest consecutive run in a string of length `10⁶`, you only need two integers: `cur` and `best`.
2. **Sort only when order doesn't matter.** In games or pairing problems (*Card Game for Two*, *Kagami Mochi*), sorting turns chaotic choices into a clean alternating loop.
3. **Check invariants before simulating step-by-step.** When a problem allows `10⁹` steps on a grid (*Number Spiral*, *Traveling*), replace the loop with O(1) distance and parity math!

## Quick Python 3 Patterns

| Pattern | Idiomatic Python 3 | Complexity |
| --- | --- | --- |
| Sum of digits | `sum(int(c) for c in str(x))` | O(digits) |
| Longest equal run | Compare `s[i] == s[i - 1]` with `cur`/`best` | O(n) time, O(1) space |
| Build a string | `parts.append(x)` then `"".join(parts)` | O(n) total |
| Make array non-decreasing | `moves += max(0, prev - x); prev = max(prev, x)` | O(n) time, O(1) space |
| 2D independent grid | `[[0] * cols for _ in range(rows)]` | O(rows · cols) |

> [!TIP]
> **Parity Shortcut on Grids:** Every unit move `(±1, 0)` or `(0, ±1)` flips `(x + y) % 2`. So reaching `(x, y)` in exactly `t` steps requires both `manhattan <= t` AND `(t - manhattan) % 2 == 0`!
