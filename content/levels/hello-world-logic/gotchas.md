# Level-Specific Python Gotchas

### 1. Never use `/` for Collatz or exact integer halving
In Python 3, `6 / 2` returns `3.0` (`float`), not `3` (`int`). Once a value exceeds `2**53` (~9 × 10¹⁵), floats silently round off the lowest digits and corrupt equality checks.

```python
# Trap:
n = n / 2        # float! Eventually loses precision

# Idiomatic:
n = n // 2       # Exact arbitrary-precision int
```

### 2. Inclusive vs exclusive `range()` bounds
`range(a, b)` covers `a, a+1, ..., b-1`. Off-by-one bugs on HackerRank/AtCoder almost always happen because `b` was excluded when the problem says *"from 0 to N inclusive"*.

```python
# Problem: iterate x from 0..A inclusive
for x in range(a + 1):
    ...
```

### 3. `input()` is slow when reading 200,000 lines
CSES tasks frequently give `N = 2 × 10⁵` numbers on separate lines or one giant line. Calling `input()` inside a loop wastes precious time; prefer `sys.stdin.buffer.read().split()`.

### 4. Don't shadow built-ins (`sum`, `list`, `max`, `min`, `id`)
Writing `sum = 0` breaks `sum(nums)` later in the same function. Name accumulators `total`, `ans`, `best`, or `count`.
