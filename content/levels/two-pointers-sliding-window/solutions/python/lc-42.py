"""42. Trapping Rain Water (LeetCode)
Time: O(n) | Space: O(1)
"""
from __future__ import annotations


def solve(height: list[int]) -> int:
    if len(height) < 3:
        return 0
    l, r = 0, len(height) - 1
    left_max = right_max = 0
    water = 0
    while l < r:
        if height[l] <= height[r]:
            if height[l] >= left_max:
                left_max = height[l]
            else:
                water += left_max - height[l]
            l += 1
        else:
            if height[r] >= right_max:
                right_max = height[r]
            else:
                water += right_max - height[r]
            r -= 1
    return water
