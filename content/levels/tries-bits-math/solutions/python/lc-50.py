"""50. Pow(x, n) (LeetCode)
Time: O(log |n|) | Space: O(1)
"""
from __future__ import annotations


def solve(x: float, n: int) -> float:
    if n < 0:
        x = 1.0 / x
        n = -n
    res = 1.0
    base = x
    exp = n
    while exp > 0:
        if exp & 1:
            res *= base
        base *= base
        exp >>= 1
    return res
