# Level-Specific Python Gotchas

### 1. Forgetting `path.copy()` when recording answers
Because `path` is mutated in-place and popped empty by the end of DFS, `ans.append(path)` stores references to the exact same empty list!

### 2. Slicing `candidates[i:]` or `s[start:end]` unnecessarily
Pass integer indices (`start`, `i + 1`) instead of copying lists during recursion.

### 3. Diagonal sets in *N-Queens*
Two cells `(r1, c1)` and `(r2, c2)` share a diagonal iff `r1 - c1 == r2 - c2` (main diagonal) or `r1 + c1 == r2 + c2` (anti-diagonal). Checking three sets beats scanning the whole board in `O(N)`.
