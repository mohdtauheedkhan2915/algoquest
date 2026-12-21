"""53. Maximum Subarray (LeetCode)
Time: O(n) | Space: O(1)
"""
from __future__ import annotations


def solve(nums: list[int]) -> int:
    cur = best = nums[0]
    for x in nums[1:]:
        cur = x if x > cur + x else cur + x
        if cur > best:
            best = cur
    return best
