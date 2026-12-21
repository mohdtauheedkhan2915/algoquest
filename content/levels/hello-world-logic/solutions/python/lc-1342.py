"""1342. Number of Steps to Reduce a Number to Zero (LeetCode)
Time: O(log n) | Space: O(1)
"""
from __future__ import annotations


def solve(num: int) -> int:
    steps = 0
    while num > 0:
        if num % 2 == 0:
            num //= 2
        else:
            num -= 1
        steps += 1
    return steps
