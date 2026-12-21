# Level-Specific Python Gotchas

### 1. `heapq` is min-heap ONLY
Negate numbers (`-x`) on push and pop whenever you need a max-heap (*Last Stone Weight*, *Task Scheduler*, lower half of *Find Median*).

### 2. Avoid `TypeError: '<' not supported between instances of 'ListNode'`
Push `(val, idx, node)` instead of `(val, node)` so ties compare the integer `idx`, never object references.

### 3. `heapify` is O(n), pushing N items is O(n log n)
When given all items up front, prefer `heapq.heapify(nums)` over looping `heappush`.
