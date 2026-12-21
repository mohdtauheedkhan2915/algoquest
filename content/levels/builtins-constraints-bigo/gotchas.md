# Level-Specific Python Gotchas

### 1. Rebuilding strings with `+=` in `Palindrome Reorder`
Building half-palindromes of length `5 × 10⁵` using `left += ch * (cnt // 2)` risks quadratic overhead. Append chunks to a list and call `"".join(left_parts)`.

### 2. Sorting tuples of `(time, +1/-1)` ties
In *Restaurant Customers*, if one customer leaves at time `t` and another arrives at `t`, sorting `(t, -1)` before `(t, +1)` handles the boundary cleanly so you don't double-count an instantaneous handoff!

### 3. `arr.sort()` vs `sorted(arr)`
`arr.sort()` mutates in-place (saving an O(n) list copy). Use `sorted(arr)` only when you need to preserve the original input order.
