# Level-Specific Python Gotchas

### 1. Recursive reversal risks `RecursionError`
On a list with `N = 5,000+` nodes, recursive linked-list reversal overflows Python's `1000`-frame default stack. Always prefer the 3-pointer iterative loop!

### 2. Guard `fast and fast.next` before `fast.next.next`
Calling `fast.next.next` when `fast.next` is `None` raises `AttributeError`.

### 3. Node identity vs node value in Hash Maps
In *Copy List with Random Pointer*, map `old_node -> new_node` (object identity), never `node.val`, because duplicate values exist!
