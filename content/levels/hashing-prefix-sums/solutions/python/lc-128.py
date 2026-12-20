"""128. Longest Consecutive Sequence (LeetCode) — Boss Fight
Time: O(n) avg | Space: O(n)
"""
from __future__ import annotations


def solve(nums: list[int]) -> int:
    num_set = set(nums)
    best = 0
    for x in num_set:
        if x - 1 not in num_set:
            cur = x
            while cur in num_set:
                cur += 1
            length = cur - x
            if length > best:
                best = length
    return best
