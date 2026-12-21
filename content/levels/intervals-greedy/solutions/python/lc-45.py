"""45. Jump Game II (LeetCode)
Time: O(n) | Space: O(1)
"""
from __future__ import annotations


def solve(nums: list[int]) -> int:
    jumps = 0
    current_end = 0
    farthest = 0
    for i in range(len(nums) - 1):
        reach = i + nums[i]
        if reach > farthest:
            farthest = reach
        if i == current_end:
            jumps += 1
            current_end = farthest
    return jumps
