"""238. Product of Array Except Self (LeetCode)
Time: O(n) | Space: O(1) extra (excluding output)
"""
from __future__ import annotations


def solve(nums: list[int]) -> list[int]:
    n = len(nums)
    out = [1] * n

    prefix = 1
    for i in range(n):
        out[i] = prefix
        prefix *= nums[i]

    suffix = 1
    for i in range(n - 1, -1, -1):
        out[i] *= suffix
        suffix *= nums[i]

    return out
