# Level Gotchas: Tries, Bits & Basic Math

## 1. Negative `//` & Bit Shifts on Negative Python Integers
In `Pow(x, n)` (LC 50), if `n < 0`, immediately invert `x = 1 / x` and negate `n = -n` *before* looping `n >>= 1` — in Python, `(-1) >> 1 == -1`, which would cause an infinite loop!

## 2. Building Words With `path + ch` in Trie DFS
On LC 212 (*Word Search II*), passing `path + ch` through DFS copies strings at every cell. Store `node.word = w` directly on the terminal Trie node, append `nxt.word`, and immediately clear `nxt.word = None` to deduplicate!

## 3. Pruning Empty Trie Subtrees (TLE Trap on LC 212)
Without deleting exhausted leaf nodes (`if not child.children: del node.children[ch]`), Word Search II rescans dead branches on dense grids like `"aaaa...a"` and hits TLE in Python.

## 4. `[[0] * n] * n` Aliasing & Input Mutation
When rotating a matrix (`LC 48`), swap in-place cleanly via `matrix.reverse()` followed by swapping `(r, c)` with `(c, r)` for `c > r`. Never build a copied row with `[[0] * n] * n`.
