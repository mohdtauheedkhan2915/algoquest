"""1281. Subtract the Product and Sum of Digits of an Integer (LeetCode)
Time: O(log10 n) | Space: O(1)
"""
from __future__ import annotations


def solve(n: int) -> int:
    prod = 1
    total = 0
    while n > 0:
        n, d = divmod(n, 10)
        prod *= d
        total += d
    return prod - total
