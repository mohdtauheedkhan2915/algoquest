"""55. Jump Game (LeetCode)
Time: O(n) | Space: O(1)
"""
from __future__ import annotations


def solve(nums: list[int]) -> bool:
    farthest = 0
    last = len(nums) - 1
    for i, jump in enumerate(nums):
        if i > farthest:
            return False
        if i + jump > farthest:
            farthest = i + jump
        if farthest >= last:
            return True
    return True
