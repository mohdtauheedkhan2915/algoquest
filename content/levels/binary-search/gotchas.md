# Level-Specific Python Gotchas

### 1. Slicing `arr[:mid]` destroys O(log n)
Recursive binary search with slices copies `O(n)` elements across levels! Always pass `(lo, hi)` indices.

### 2. Infinite loop when searching `Last True`
Because `(lo + hi) // 2` rounds **down**, using `lo = mid` in a `while lo < hi` loop hangs forever when `hi == lo + 1` and `ok(lo)` is `True`! For `Last True`, bias `mid` **up**:

```python
mid = lo + (hi - lo + 1) // 2
if ok(mid):
    lo = mid
else:
    hi = mid - 1
```

### 3. Float ceiling `math.ceil(a / b)` loses precision for huge integers
On CSES (`t ≤ 10⁹`, machine times `≤ 10⁹`), `a / b` converts to IEEE-754 float (53-bit mantissa). Use integer ceiling division instead:

```python
# Exact integer ceil for positive a, b:
hours = (pile + k - 1) // k
```

### 4. Tight upper bound `hi` on CSES *Factory Machines*
If `n = 1`, `k[0] = 10⁹`, `t = 10⁹`, the answer reaches `10¹⁸`! Set `hi = min(machines) * t` (exact tight bound), never a hardcoded `10**9`!

### 5. `bisect_left` vs `bisect_right`
- `bisect_left(a, x)` returns the **first index `i`** where `a[i] >= x` (insertion point before duplicates).
- `bisect_right(a, x)` returns the **first index `i`** where `a[i] > x` (one past the last `x`).
- Remember to check `idx < len(a) and a[idx] == x` before claiming `x` was found!
