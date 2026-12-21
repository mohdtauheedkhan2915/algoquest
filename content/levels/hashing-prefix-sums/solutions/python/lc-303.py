"""303. Range Sum Query - Immutable (LeetCode)
Time: O(n) build, O(1) query | Space: O(n)
"""
from __future__ import annotations


class NumArray:
    def __init__(self, nums: list[int]) -> None:
        self.pref = [0] * (len(nums) + 1)
        for i, x in enumerate(nums):
            self.pref[i + 1] = self.pref[i] + x

    def sumRange(self, left: int, right: int) -> int:
        return self.pref[right + 1] - self.pref[left]
