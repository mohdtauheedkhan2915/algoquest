"""191. Number of 1 Bits (LeetCode)
Time: O(popcount(n)) | Space: O(1)
"""
from __future__ import annotations


def solve(n: int) -> int:
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count
