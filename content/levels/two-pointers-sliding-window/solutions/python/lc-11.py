"""11. Container With Most Water (LeetCode)
Time: O(n) | Space: O(1)
"""
from __future__ import annotations


def solve(height: list[int]) -> int:
    l, r = 0, len(height) - 1
    best = 0
    while l < r:
        h = height[l] if height[l] < height[r] else height[r]
        area = h * (r - l)
        if area > best:
            best = area
        if height[l] < height[r]:
            l += 1
        else:
            r -= 1
    return best
