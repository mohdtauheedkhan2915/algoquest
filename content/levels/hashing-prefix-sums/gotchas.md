# Level-Specific Python Gotchas

### 1. Forgetting `counts = {0: 1}` in prefix sum maps
The empty prefix before index `0` has sum `0`. Forgetting to seed `{0: 1}` silently misses every valid subarray starting at index `0`!

```python
# Trap:
counts = {}

# Idiomatic:
counts = {0: 1}  # Empty prefix sum == 0 occurs once before scanning
```

### 2. Mutable keys (`list`) are unhashable
You cannot put a `list` of 26 letter counts as a `dict` key. Convert it to a `tuple(freq)` (or use `"".join(...)` cautiously—tuples of ints never suffer separator ambiguity!).

```python
freq = [0] * 26
for ch in word:
    freq[ord(ch) - 97] += 1
groups[tuple(freq)].append(word)
```

### 3. `sum(nums[l:r+1])` inside a query loop is O(N · Q)
Slicing creates a copy AND sums linearly every query. Build a 1-indexed `prefix` array once and subtract `prefix[r + 1] - prefix[l]` in O(1).

### 4. Python `%` vs C++ `%` on negative numbers
In Python, `-7 % 5 == 3` (always matches divisor sign `5`). That's awesome for `Subarray Divisibility` (CSES 1662), where C++ learners have to write `((s % n) + n) % n`. Just make sure you know both when reading C++ editorials!
