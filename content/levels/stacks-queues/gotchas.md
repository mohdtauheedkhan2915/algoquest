# Level-Specific Python Gotchas

### 1. Negative `//` breaks *Evaluate Reverse Polish Notation*
`-3 // 2 == -2` in Python, while RPN requires truncation toward zero (`-1`). Use `int(a / b)` (safe for RPN constraints) or exact sign-corrected `abs(a) // abs(b)`.

### 2. Operand pop order in RPN
When popping for `a - b` or `a / b`, the **first** `stack.pop()` is `b` (right operand) and the **second** is `a` (left operand)!

### 3. `list.pop(0)` kills FIFO queues
Always import `from collections import deque` whenever removing from the front of a sequence.
