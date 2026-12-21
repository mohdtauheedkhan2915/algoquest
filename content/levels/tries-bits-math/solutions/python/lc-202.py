"""202. Happy Number (LeetCode)
Time: O(log n) | Space: O(1)
"""
from __future__ import annotations


def _next(n: int) -> int:
    total = 0
    while n:
        n, d = divmod(n, 10)
        total += d * d
    return total


def solve(n: int) -> bool:
    slow = n
    fast = _next(n)
    while fast != 1 and slow != fast:
        slow = _next(slow)
        fast = _next(_next(fast))
    return fast == 1
