"""283. Move Zeroes (LeetCode)
Time: O(n) | Space: O(1)
"""
from __future__ import annotations


def solve(nums: list[int]) -> list[int]:
    write = 0
    for i in range(len(nums)):
        if nums[i] != 0:
            nums[write], nums[i] = nums[i], nums[write]
            write += 1
    return nums
