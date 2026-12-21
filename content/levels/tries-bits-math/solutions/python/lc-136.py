"""136. Single Number (LeetCode)
Time: O(n) | Space: O(1)
"""
from __future__ import annotations


def solve(nums: list[int]) -> int:
    ans = 0
    for x in nums:
        ans ^= x
    return ans
