"""231. Power of Two (LeetCode)
Time: O(1) | Space: O(1)
"""
from __future__ import annotations


def solve(n: int) -> bool:
    return n > 0 and (n & (n - 1)) == 0
