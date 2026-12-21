"""485. Max Consecutive Ones (LeetCode)
Time: O(n) | Space: O(1)
"""
from __future__ import annotations


def solve(nums: list[int]) -> int:
    best = cur = 0
    for x in nums:
        if x == 1:
            cur += 1
            if cur > best:
                best = cur
        else:
            cur = 0
    return best
