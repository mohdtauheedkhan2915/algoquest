"""268. Missing Number (LeetCode)
Time: O(n) | Space: O(1)
"""
from __future__ import annotations


def solve(nums: list[int]) -> int:
    ans = len(nums)
    for i, x in enumerate(nums):
        ans ^= i ^ x
    return ans
