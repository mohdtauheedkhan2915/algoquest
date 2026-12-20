"""217. Contains Duplicate (LeetCode)
Time: O(n) avg | Space: O(n)
"""
from __future__ import annotations


def solve(nums: list[int]) -> bool:
    seen: set[int] = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False
