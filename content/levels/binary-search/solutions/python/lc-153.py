"""153. Find Minimum in Rotated Sorted Array (LeetCode)
Time: O(log n) | Space: O(1)
"""
from __future__ import annotations


def solve(nums: list[int]) -> int:
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] <= nums[hi]:
            hi = mid
        else:
            lo = mid + 1
    return nums[lo]
