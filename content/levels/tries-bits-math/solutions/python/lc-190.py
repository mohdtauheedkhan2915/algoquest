"""190. Reverse Bits (LeetCode)
Time: O(1) | Space: O(1)
"""
from __future__ import annotations


def solve(n: int) -> int:
    res = 0
    for _ in range(32):
        res = (res << 1) | (n & 1)
        n >>= 1
    return res
