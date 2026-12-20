"""34. Find First and Last Position of Element in Sorted Array (LeetCode)
Time: O(log n) | Space: O(1)
"""
from __future__ import annotations


def lower_bound(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] >= target:
            hi = mid
        else:
            lo = mid + 1
    return lo


def solve(nums: list[int], target: int) -> list[int]:
    left = lower_bound(nums, target)
    if left == len(nums) or nums[left] != target:
        return [-1, -1]
    right = lower_bound(nums, target + 1) - 1
    return [left, right]
