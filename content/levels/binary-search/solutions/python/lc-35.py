"""35. Search Insert Position (LeetCode)
Time: O(log n) | Space: O(1)
"""
from __future__ import annotations


def solve(nums: list[int], target: int) -> int:
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = lo + (hi - lo) // 2
        if nums[mid] >= target:
            hi = mid
        else:
            lo = mid + 1
    return lo
