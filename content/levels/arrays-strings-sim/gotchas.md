# Level-Specific Python Gotchas

### 1. Never build a 2D board with `[[0] * m] * n`
Every row points to the exact same list object in memory. Always use `[[0] * m for _ in range(n)]`.

### 2. Avoid `ans += ch` in large string loops
Strings are immutable. For `N = 10⁶` (CSES *Repetitions* / *Palindrome Reorder*), accumulate into a `list` and call `"".join(parts)` once.

### 3. `s.strip()` when reading strings from `sys.stdin`
`sys.stdin.readline()` includes the trailing `\n`! Forgetting `.strip()` silently adds an extra character and breaks `len(s)` and run lengths.
