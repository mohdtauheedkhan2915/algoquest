"""1480. Running Sum of 1d Array (LeetCode)
Time: O(n) | Space: O(n)
"""
from __future__ import annotations


def solve(nums: list[int]) -> list[int]:
    out: list[int] = []
    total = 0
    for x in nums:
        total += x
        out.append(total)
    return out
