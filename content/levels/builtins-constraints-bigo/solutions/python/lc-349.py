"""349. Intersection of Two Arrays (LeetCode)
Time: O(n + m) | Space: O(n + m)
"""
from __future__ import annotations


def solve(nums1: list[int], nums2: list[int]) -> list[int]:
    return list(set(nums1) & set(nums2))
