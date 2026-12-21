# Tries, Bits & Basic Math

These compact techniques show up repeatedly as Medium polish questions and as helpers inside harder search problems (like pruning DFS grids with a Trie).

:::diagram logic-budget

## 1. Bit Manipulation Essentials (Python Arbitrary-Precision!)
Because Python integers have **no fixed 32-bit sign limit**, be careful with negative shifts and `~x`:
- **XOR cancels pairs:** `a ^ a == 0` and `a ^ 0 == a` (order-independent!).
- **Drop lowest set bit:** `n &= n - 1` loops only `popcount(n)` times (`LC 191`, `LC 338`).
- **Force unsigned 32-bit mask when reversing/shifting:** mask with `0xFFFFFFFF`.
- **Fast exponentiation (Binary Lifting):** Square the base and halve the exponent (`e >>= 1`) to compute `xⁿ` in O(log n).

## 2. Prefix Trie (Compact Dict Implementation)
Instead of a 26-slot array with `ord(ch) - ord('a')`, Python dicts keep memory proportional to actual branches:
```python
class TrieNode:
    __slots__ = ("children", "word")
    def __init__(self) -> None:
        self.children: dict[str, TrieNode] = {}
        self.word: str | None = None
```
Storing `node.word = w` directly at terminal nodes makes **Word Search II (LC 212)** clean and avoids string concatenation `path + ch` during DFS!

## 3. In-Place Matrix & Cycle Tricks
- **Rotate 90° clockwise (LC 48):** Reverse rows vertically (or transpose), then reverse each row.
- **Cycle detection in math sequences (LC 202 Happy Number):** Floyd's slow/fast pointers save the O(n) `seen` set.

| Cue in prompt | Tool | Time |
|---|---|---|
| "every element appears twice except one" | XOR fold | O(n) / O(1) |
| "count/reverse bits of 32-bit int" | `n &= n - 1` / `res = (res << 1) | (n & 1)` | O(k) |
| "x^n for huge n (incl. negative)" | Binary exponentiation | O(log \|n\|) |
| "prefix lookup + multi-word board search" | Trie + backtracking + node pruning | O(cells · 4 · 3^L) |
