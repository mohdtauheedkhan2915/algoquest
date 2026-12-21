# Heaps & Priority Queues — 1-Page Mental Model

Whenever a problem repeatedly asks for the **min/max so far**, **top-K elements**, **k-way merge**, or **streaming median**, reach for **`heapq`** (`O(log n)` push/pop, `O(1)` peek at `heap[0]`).

:::diagram logic-budget

## The Three Heap Patterns

| Pattern | Heap Setup (Python `heapq`) | Time |
| --- | --- | --- |
| **Top-K Largest** (`lc-703`, `lc-215`) | **Min-heap** capped at size `k` | O(N log K) |
| **Max-Heap / Cooldown** (`lc-1046`, `lc-621`) | Negate values `(-x)` | O(N log N) |
| **K-Way Merge** (`lc-23`) | Min-heap of `(node.val, tie_id, node)` | O(N log K) |
| **Streaming Median** (`lc-295`) | Max-heap `low` (negated) + min-heap `high`, balanced within size 1 | O(log N) add / O(1) median |

> [!WARNING]
> **Tuple Comparison Trap:** Python compares tuple elements left-to-right when ties occur! When pushing `(val, node)` in *Merge k Sorted Lists*, two equal `val`s trigger `node1 < node2` and raise `TypeError`. Always include an incrementing counter: `(node.val, seq, node)`!
