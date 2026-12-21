"""167. Two Sum II - Input Array Is Sorted (LeetCode)
Time: O(n) | Space: O(1)
"""
from __future__ import annotations


def solve(numbers: list[int], target: int) -> list[int]:
    l, r = 0, len(numbers) - 1
    while l < r:
        total = numbers[l] + numbers[r]
        if total == target:
            return [l + 1, r + 1]
        if total < target:
            l += 1
        else:
            r -= 1
    return []
