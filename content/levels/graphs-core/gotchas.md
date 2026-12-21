# Level-Specific Python Gotchas

### 1. Adjacency lists: never multiply `[[]] * n`
`adj = [[]] * n` aliases every vertex's neighbor list together! Always write `adj = [[] for _ in range(n)]`.

### 2. Mark `visited` when ENQUEUEING, not when dequeuing
In BFS, marking `visited` after `popleft()` pushes the same node dozens of times and causes MLE/TLE on grids.

### 3. Iterative DFS for CSES 1000×1000 grids
In *Counting Rooms* (CSES 1192), a winding corridor can exceed 1000 recursive calls. Always use an iterative stack/queue on grids.
