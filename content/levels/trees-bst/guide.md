# Trees & BST — 1-Page Mental Model

A binary tree is a recursive graph with zero cycles. Almost every interview problem fits one of three templates: **post-order return**, **top-down bounds**, or **deque BFS**.

:::diagram logic-budget

## The Three Tree Templates

| Clue | Template | Key Idea |
| --- | --- | --- |
| Depth, Invert, Same, Diameter, Max Path Sum | **Post-order DFS** | Compute `left`, `right`, combine; distinguish *bend* vs *single arm*! |
| Level Order, Zigzag, Right Side View | **Level BFS (`deque`)** | Loop `for _ in range(len(q)):` to isolate one level at a time |
| Validate BST, Kth Smallest, BST LCA | **BST Bounds / In-order** | Pass `(lo, hi)` bounds strictly downward—never just compare `node.left.val < node.val`! |

> [!WARNING]
> **Skewed Tree Gotcha:** A tree of `10⁵` right-children acts like a linked list! On Python judges with tight recursion limits, know how to swap DFS for an explicit `stack` and always use `collections.deque` for BFS (`popleft()`, never `pop(0)`).
