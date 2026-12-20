"""1. Two Sum (LeetCode)
Time: O(n) avg | Space: O(n)
"""
from __future__ import annotations


def solve(nums: list[int], target: int) -> list[int]:
    seen: dict[int, int] = {}
    for i, x in enumerate(nums):
        complement = target - x
        if complement in seen:
            return [seen[complement], i]
        seen[x] = i
    return []
