"""70. Climbing Stairs (LeetCode)
Time: O(n) | Space: O(1)
"""
from __future__ import annotations


def solve(n: int) -> int:
    if n <= 2:
        return n
    prev2, prev1 = 1, 2
    for _ in range(3, n + 1):
        prev2, prev1 = prev1, prev2 + prev1
    return prev1
