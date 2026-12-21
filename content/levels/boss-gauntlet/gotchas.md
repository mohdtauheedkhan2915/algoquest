# Level Gotchas: Boss Gauntlet Checklist

Before submitting any untagged Medium problem in Python 3, scan this 30-second bug list:

- **Queue operations:** Did you accidentally call `list.pop(0)` instead of `collections.deque.popleft()`?
- **2D grids:** Did you build visited/DP tables with `[[False] * cols for _ in range(rows)]` (never `* rows`)?
- **Input mutation:** Are you marking cells visited cleanly or restoring temporary sentinels if the caller reuses the grid?
- **Window shrink:** In sliding window problems, is `while invalid:` updating counts and `left` in the right order?
- **Cycles & DSU:** In graph/grouping problems, did you compress paths iteratively and handle disconnected components?
- **Edge cases:** Empty input, single element, all identical values, already sorted, reverse sorted, and impossible outputs.
