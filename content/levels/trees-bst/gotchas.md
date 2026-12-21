# Level-Specific Python Gotchas

### 1. Comparing only immediate children fails *Validate BST*
`node.left.val < node.val < node.right.val` misses a deep node on the left subtree that exceeds an ancestor's value! Pass `(low, high)` bounds down every branch.

### 2. `deque.popleft()` in Level Order Traversal
Never use `queue.pop(0)` on a Python list—it silently turns `O(N)` BFS into `O(N²)`.

### 3. Negative values in *Binary Tree Maximum Path Sum*
Initialize `best = float("-inf")` (or `root.val`), **NOT** `0`, and clamp child arm gains with `max(0, gain(child))`.
